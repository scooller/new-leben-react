const inflight = new Map()
const PREFIX = 'lb_api:'
const VERSION_STORAGE_KEY = 'lb_api_cache_version'
export const CACHE_INVALIDATED_EVENT = 'leben:cache-invalidated'
export const PROJECTS_CATALOG_URL = '/api/v1/proyectos?perPage=100'
const DEFAULT_TTL = 5 * 60 * 1000 // 5 minutes
const DEV_TTL = 30 * 1000 // 30 seconds in local/staging dev
const API_BASE = (import.meta.env.VITE_API_TARGET || 'https://dev.ileben.cl').replace(/\/(?:api(?:\/v1)?)?\/?$/, '')
const API_TOKEN = import.meta.env.VITE_API_TOKEN || ''
const externalCleaners = new Set()
let activeRequests = 0
const loadingListeners = new Set()

function trackRequest(delta) {
  activeRequests = Math.max(0, activeRequests + delta)
  for (const listener of loadingListeners) {
    try {
      listener(activeRequests > 0)
    } catch {
      // fail silent
    }
  }
}

export function subscribeApiLoading(listener) {
  if (typeof listener !== 'function') return () => {}
  loadingListeners.add(listener)
  listener(activeRequests > 0)
  return () => loadingListeners.delete(listener)
}

const LOCAL_CACHE_PREFIXES = [
  'lb_page_cache:',
  'lb_hero_cache:',
  'lb_nav_',
]

export const isDev = Boolean(
  import.meta.env.DEV ||
  (typeof window !== 'undefined' && (
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.hostname.startsWith('dev.') ||
    window.location.hostname.startsWith('test.') ||
    window.location.port !== ''
  ))
)

export function registerCacheCleaner(fn) {
  if (typeof fn !== 'function') return () => {}
  externalCleaners.add(fn)
  return () => externalCleaners.delete(fn)
}

function readStoredVersion() {
  if (typeof window === 'undefined') return ''
  try {
    return window.localStorage.getItem(VERSION_STORAGE_KEY) || ''
  } catch {
    return ''
  }
}

let activeCacheVersion = readStoredVersion()
let versionHandshakeSettled = false
let versionHandshakePromise = null

function clearLocalCaches() {
  try {
    const keys = Object.keys(window.localStorage).filter((k) =>
      LOCAL_CACHE_PREFIXES.some((prefix) => k.startsWith(prefix))
    )
    for (const k of keys) {
      window.localStorage.removeItem(k)
    }
  } catch {
    // ignore storage quota / private mode errors
  }
}

/**
 * Clear cached API responses from sessionStorage.
 * When called without pattern, also clears localStorage CMS/hero/menu caches
 * and notifies registered module caches to reset.
 * @param {string} [pattern] - optional substring filter (e.g. 'plantas')
 */
export function clearApiCache(pattern) {
  try {
    const keys = Object.keys(sessionStorage).filter((k) => k.startsWith(PREFIX))
    for (const k of keys) {
      if (!pattern || k.includes(pattern)) {
        sessionStorage.removeItem(k)
      }
    }
  } catch {
    // fail silent
  }

  if (!pattern && typeof window !== 'undefined') {
    clearLocalCaches()
    for (const cleaner of externalCleaners) {
      try {
        cleaner()
      } catch {
        // fail silent
      }
    }
    window.dispatchEvent(new CustomEvent(CACHE_INVALIDATED_EVENT))
  }
}

function applyCacheVersion(nextVersion) {
  if (!nextVersion) return
  const normalized = String(nextVersion).trim()
  if (!normalized || normalized === activeCacheVersion) return

  const hadPreviousVersion = activeCacheVersion !== ''
  activeCacheVersion = normalized
  try {
    window.localStorage.setItem(VERSION_STORAGE_KEY, normalized)
  } catch {
    // ignore storage quota / private mode errors
  }

  if (hadPreviousVersion) {
    clearApiCache()
  } else {
    // First handshake with server version: drop any pre-existing unversioned caches.
    clearApiCache()
  }
}

/**
 * Resolve partial API paths (e.g. '/api/v1/proyectos') to full API URLs.
 * In local Vite dev (`import.meta.env.DEV`), keeps relative path for Vite dev proxy
 * unless a full URL is already passed.
 */
export function resolveApiUrl(url) {
  if (!url || typeof url !== 'string') return url
  if (/^https?:\/\//i.test(url)) return url
  const normalizedPath = url.startsWith('/') ? url : `/${url}`
  if (import.meta.env.DEV) return normalizedPath
  return `${API_BASE}${normalizedPath}`
}

function appendCacheVersionParam(url) {
  if (!activeCacheVersion || !url || !url.includes('/api/')) return url
  if (url.includes('_cv=')) return url
  const sep = url.includes('?') ? '&' : '?'
  return `${url}${sep}_cv=${encodeURIComponent(activeCacheVersion)}`
}

function readCache(key) {
  try {
    const raw = sessionStorage.getItem(PREFIX + key)
    if (!raw) return null
    const { val, exp, v } = JSON.parse(raw)
    if (Date.now() > exp || (activeCacheVersion && v !== activeCacheVersion)) {
      sessionStorage.removeItem(PREFIX + key)
      return null
    }
    return val
  } catch {
    return null
  }
}

function writeCache(key, val, ttl) {
  try {
    sessionStorage.setItem(PREFIX + key, JSON.stringify({
      val,
      exp: Date.now() + ttl,
      v: activeCacheVersion || '',
    }))
  } catch {
    // Quota exceeded / private mode — fail silent
  }
}

function startVersionHandshake() {
  if (typeof window === 'undefined') {
    versionHandshakeSettled = true
    return Promise.resolve()
  }

  try {
    const currentUrl = new URL(window.location.href)
    if (currentUrl.searchParams.has('clear_cache') || currentUrl.searchParams.has('fresh')) {
      activeCacheVersion = ''
      try {
        window.localStorage.removeItem(VERSION_STORAGE_KEY)
      } catch {
        // ignore storage errors
      }
      clearApiCache()
      currentUrl.searchParams.delete('clear_cache')
      currentUrl.searchParams.delete('fresh')
      window.history.replaceState(window.history.state, '', currentUrl.toString())
    }
  } catch {
    // ignore URL errors
  }

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null
  const timer = controller ? window.setTimeout(() => controller.abort(), 1200) : null

  const headers = {
    Accept: 'application/json',
    ...(API_TOKEN && !import.meta.env.DEV ? { Authorization: `Bearer ${API_TOKEN}` } : {}),
  }

  versionHandshakePromise = fetch(resolveApiUrl('/api/v1/cache-version'), {
    cache: 'no-store',
    headers,
    signal: controller?.signal,
  })
    .then(async (r) => {
      if (!r.ok) return
      const headerVer = r.headers.get('x-api-cache-version')
      let bodyVer = ''
      const ct = r.headers.get('content-type') || ''
      if (ct.includes('application/json')) {
        const json = await r.json().catch(() => null)
        bodyVer = json?.cache_version || ''
      }
      applyCacheVersion(bodyVer || headerVer)
    })
    .catch(() => {
      // Network/timeout fallback: keep working with current cache state
    })
    .finally(() => {
      if (timer) window.clearTimeout(timer)
      versionHandshakeSettled = true
    })

  return versionHandshakePromise
}

if (typeof window !== 'undefined') {
  startVersionHandshake()
  window.clearApiCache = clearApiCache
}

export function waitForCacheVersion() {
  return versionHandshakeSettled || !versionHandshakePromise
    ? Promise.resolve()
    : versionHandshakePromise
}

export function fetchProjectsCatalog(options) {
  return apiFetch(PROJECTS_CATALOG_URL, options)
}

/**
 * Centralized API fetch with JSON validation, error handling,
 * in-flight request deduplication, version-aware invalidation,
 * and sessionStorage caching.
 * Returns { data, error, meta } — throws nothing, catches everything.
 *
 * @param {string} url — API endpoint path (e.g. '/api/v1/proyectos')
 * @param {object} [options] — fetch options + cache config: { cache?: boolean, ttl?: number }
 * @returns {Promise<{ data: any|null, error: string|null, meta?: any }>}
 */
export async function apiFetch(url, options = {}) {
  const isGet = !options.method || options.method.toUpperCase() === 'GET'
  const useCache = isGet && options.cache !== false
  const ttl = options.ttl ?? (isDev ? DEV_TTL : DEFAULT_TTL)

  if (useCache) {
    let cached = readCache(url)
    if (cached) {
      if (!versionHandshakeSettled && versionHandshakePromise) {
        await versionHandshakePromise
        cached = readCache(url)
      }
      if (cached) return cached
    }
  }
  if (isGet && inflight.has(url)) return inflight.get(url)

  const resolvedUrl = resolveApiUrl(url)
  const headers = {
    Accept: 'application/json',
    ...(API_TOKEN && !import.meta.env.DEV ? { Authorization: `Bearer ${API_TOKEN}` } : {}),
    ...(options.headers || {}),
  }

  trackRequest(1)
  const promise = (async () => {
    try {
      const attemptFetch = async () => {
        const fetchUrl = isGet ? appendCacheVersionParam(resolvedUrl) : resolvedUrl
        return fetch(fetchUrl, { ...options, headers })
      }
      let r
      try {
        r = await attemptFetch()
        if (isGet && (r.status === 429 || r.status >= 500)) {
          await new Promise((res) => setTimeout(res, 350))
          r = await attemptFetch()
        }
      } catch {
        if (!isGet) return { data: null, error: 'Error de conexión' }
        await new Promise((res) => setTimeout(res, 350))
        try {
          r = await attemptFetch()
        } catch {
          return { data: null, error: 'Error de conexión' }
        }
      }

      if (!r.ok) {
        return { data: null, error: `HTTP ${r.status}` }
      }

      const headerVer = r.headers.get('x-api-cache-version')
      if (headerVer) {
        applyCacheVersion(headerVer)
      }

      const ct = r.headers.get('content-type') || ''
      if (!ct.includes('application/json')) {
        return { data: null, error: 'Respuesta no es JSON' }
      }

      const json = await r.json()
      if (json?.cache_version) {
        applyCacheVersion(json.cache_version)
      }
      const meta = json.meta || (json.last_page ? { total: json.total, last_page: json.last_page } : null)
      const resData = (json && typeof json === 'object' && 'data' in json) ? json.data : json
      const res = { data: resData, error: null, meta }

      if (useCache && res.data !== null) {
        writeCache(url, res, ttl)
      }

      return res
    } catch {
      return { data: null, error: 'Error de conexión' }
    } finally {
      inflight.delete(url)
      trackRequest(-1)
    }
  })()

  if (isGet) {
    inflight.set(url, promise)
  }

  return promise
}
