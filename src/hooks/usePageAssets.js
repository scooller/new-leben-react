// ============================================================
// usePageAssets — injects per-page custom_css & custom_js from
// /api/v1/pages/{slug} and removes them on unmount / slug change.
// Uses stale-while-revalidate localStorage cache so hero images
// and page metadata paint on frame 0 without waiting for the API.
// ============================================================

import { useEffect, useState } from 'react'
import { apiFetch, CACHE_INVALIDATED_EVENT, waitForCacheVersion } from '../lib/apiFetch.js'

const PAGE_CACHE_PREFIX = 'lb_page_cache:'
export const PAGE_MODALS_EVENT = 'leben:page-modals'

let activePageModals = []

export function getActivePageModals() {
  return activePageModals
}

function publishPageModals(modals) {
  activePageModals = modals
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PAGE_MODALS_EVENT, { detail: modals }))
  }
}

export function readCachedPage(slug) {
  if (!slug || typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(`${PAGE_CACHE_PREFIX}${slug}`)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function writeCachedPage(slug, data) {
  if (!slug || !data || typeof window === 'undefined') return
  try {
    window.localStorage.setItem(`${PAGE_CACHE_PREFIX}${slug}`, JSON.stringify(data))
  } catch {
    // ignore storage quota / private mode errors
  }
}

const stripWrapperTags = (code, tag) =>
  String(code || '')
    .trim()
    .replace(new RegExp(`^<${tag}[^>]*>\\s*`, 'i'), '')
    .replace(new RegExp(`\\s*</${tag}>$`, 'i'), '')
    .trim()

function useInjectPageAssets(page, fallbackSlug = 'page') {
  const slug = page?.slug || fallbackSlug
  const css = stripWrapperTags(page?.custom_css, 'style')
  const cssMobile = stripWrapperTags(page?.custom_css_mobile, 'style')
  const js = stripWrapperTags(page?.custom_js, 'script')

  useEffect(() => {
    if (!css) return undefined
    const style = document.createElement('style')
    style.setAttribute('data-page-css', slug)
    style.textContent = css
    document.head.appendChild(style)
    return () => {
      style.remove()
    }
  }, [slug, css])

  useEffect(() => {
    if (!cssMobile) return undefined
    const style = document.createElement('style')
    style.setAttribute('data-page-css-mobile', slug)
    style.media = '(max-width: 767.98px)'
    style.textContent = cssMobile
    document.head.appendChild(style)
    return () => {
      style.remove()
    }
  }, [slug, cssMobile])

  useEffect(() => {
    if (!js) return undefined
    const script = document.createElement('script')
    script.setAttribute('data-page-js', slug)
    script.textContent = js
    document.body.appendChild(script)
    return () => {
      script.remove()
    }
  }, [slug, js])
}

export function usePageState(pageOrSlug) {
  const isSlug = typeof pageOrSlug === 'string' && pageOrSlug.trim() !== ''
  const cleanSlug = isSlug ? pageOrSlug.trim() : ''
  const [fetchedPage, setFetchedPage] = useState(() => (isSlug ? readCachedPage(cleanSlug) : null))
  const [loading, setLoading] = useState(() => (isSlug ? !readCachedPage(cleanSlug) : false))

  useEffect(() => {
    if (!isSlug) {
      setFetchedPage(null)
      setLoading(false)
      return undefined
    }

    const cached = readCachedPage(cleanSlug)
    setFetchedPage(cached)
    setLoading(!cached)

    let cancelled = false

    const loadPage = async () => {
      await waitForCacheVersion()
      if (cancelled) return
      const { data, error } = await apiFetch(`/api/v1/pages/${cleanSlug}`)
      if (cancelled) return
      if (!error && data) {
        writeCachedPage(cleanSlug, data)
        setFetchedPage(data)
      }
      setLoading(false)
    }

    loadPage()

    const handleInvalidated = () => {
      loadPage()
    }
    window.addEventListener(CACHE_INVALIDATED_EVENT, handleInvalidated)

    return () => {
      cancelled = true
      window.removeEventListener(CACHE_INVALIDATED_EVENT, handleInvalidated)
    }
  }, [isSlug, cleanSlug])

  const page = isSlug ? fetchedPage : pageOrSlug
  useInjectPageAssets(page, isSlug ? cleanSlug : 'page')

  useEffect(() => {
    const modals = Array.isArray(page?.sections)
      ? page.sections.filter((s) => s?.type === 'modal' && s.is_active !== false && s.key)
      : []
    publishPageModals(modals)
    return () => publishPageModals([])
  }, [page])

  return { page, loading: isSlug ? loading : false }
}

export function usePageAssets(pageOrSlug) {
  return usePageState(pageOrSlug).page
}
