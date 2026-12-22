import { apiFetch } from './apiFetch.js'

const UTM_SESSION_STORAGE_KEY = 'ileben-utms-session'
export const UTM_CONFIG_READY_EVENT = 'leben:utm-config-ready'

let utmDefaultOverrides = {}
let hasSyncedBackendConfig = false
const initialPageSearch = typeof window !== 'undefined' ? (window.location.search || '') : ''

export const UTM_PARAM_CONFIG = [
  { key: 'utm_source', defaultValue: 'direct', replace: true },
  { key: 'utm_medium', defaultValue: 'organic', replace: true },
  { key: 'utm_campaign', defaultValue: 'campaign', replace: true },
  { key: 'utm_term', defaultValue: 'none', replace: true },
  { key: 'utm_content', defaultValue: 'none', replace: true },
  { key: 'utm_site', defaultValue: '', replace: true },
]

export const DEFAULT_UTM_EVENTS = [
  { event_name: 'page_view', trigger: 'pageview', selector: '', enabled: true },
  { event_name: 'plant_click', trigger: 'click', selector: '[data-utm-event="plant_click"], .bs-plantas-slider-container:not(.bs-gallery-slider) a[data-fancybox], .bs-plantas-showcase a[data-fancybox]', enabled: true },
  { event_name: 'reserve_click', trigger: 'click', selector: '[data-utm-event="reserve_click"]', enabled: true },
  { event_name: 'reservation_attempt', trigger: 'js', selector: '', enabled: true },
  { event_name: 'reservation_success', trigger: 'js', selector: '', enabled: true },
  { event_name: 'reservation_error', trigger: 'js', selector: '', enabled: true },
  { event_name: 'checkout_start', trigger: 'js', selector: '', enabled: true },
  { event_name: 'checkout_success', trigger: 'js', selector: '', enabled: true },
  { event_name: 'checkout_error', trigger: 'js', selector: '', enabled: true },
  { event_name: 'form_submit', trigger: 'submit', selector: '', enabled: true },
  { event_name: 'form_error', trigger: 'js', selector: '', enabled: true },
  { event_name: 'wa_link', trigger: 'click', selector: 'a[href*="wa.me"], .link_whatsapp', enabled: true },
  { event_name: 'click_email', trigger: 'click', selector: 'a[href^="mailto:"], .link_email', enabled: true },
  { event_name: 'click_phone', trigger: 'click', selector: 'a[href^="tel:"], .link_telefono', enabled: true },
  { event_name: 'brochure_download', trigger: 'click', selector: 'a[href$=".pdf"], .btn-brochure', enabled: true },
  { event_name: 'tour_virtual_click', trigger: 'click', selector: '[data-utm-event="tour_virtual_click"], .btn-tour-virtual', enabled: true },
  { event_name: 'cotizar_click', trigger: 'click', selector: '[data-utm-event="cotizar_click"], .btn-cotiza, .btn-cotizar', enabled: true },
  { event_name: 'schedule_visit', trigger: 'click', selector: '[data-utm-event="schedule_visit"], .btn-agendar-visita', enabled: true },
  { event_name: 'map_click', trigger: 'click', selector: '[data-utm-event="map_click"], .link_mapa', enabled: true },
  { event_name: 'plant_filter', trigger: 'click', selector: '[data-utm-event="plant_filter"], .bs-plantas-showcase [data-action="filter"]', enabled: true },
  { event_name: 'masterplan_hotspot_click', trigger: 'click', selector: '[data-utm-event="masterplan_hotspot_click"], .bs-hotspot-btn', enabled: true },
  { event_name: 'masterplan_cta_click', trigger: 'click', selector: '[data-utm-event="masterplan_cta_click"], .bs-hotspot-popover a', enabled: true },
  { event_name: 'entorno_category_click', trigger: 'click', selector: '[data-utm-event="entorno_category_click"], .bs-entorno-nav .nav-link', enabled: true },
  { event_name: 'video_play', trigger: 'click', selector: '[data-utm-event="video_play"], .bs-video, .video-mask, .bs-video-overlay', enabled: true },
]

let utmTagConfig = {
  clean_url: true,
  cookie_domain: '',
  storage_type: 'cookie',
  cookie_expiry: 1,
  extra_params: [],
  case_sensitive: false,
  rules: [],
  enable_links: false,
  links_selector: '',
  enable_forms: false,
  forms_selector: '',
  custom_events: DEFAULT_UTM_EVENTS,
}

let saleEventOptions = {
  isSaleEvent: false,
  saleCampaignOverride: '',
  saleUtmCampaign: '',
}

const normalizeUtmValue = (value) => {
  if (value === null || value === undefined) return ''
  try {
    return decodeURIComponent(`${value}`.trim())
  } catch {
    return `${value}`.trim()
  }
}

export const getUtmTagConfig = () => utmTagConfig

export const getActiveParamConfigs = () => {
  const seen = new Set()
  const list = []
  const extras = Array.isArray(utmTagConfig.extra_params) ? utmTagConfig.extra_params : []

  UTM_PARAM_CONFIG.forEach((p) => {
    seen.add(p.key)
    list.push(p)
  })

  extras.forEach((item) => {
    const key = normalizeUtmValue(item?.key)
    if (!key || seen.has(key)) return
    seen.add(key)
    list.push({
      key,
      defaultValue: normalizeUtmValue(item?.default ?? ''),
      replace: item?.replace !== false,
    })
  })

  return list
}

export const applyStandardization = (value) => {
  const str = normalizeUtmValue(value)
  const rules = utmTagConfig.rules
  if (!str || !Array.isArray(rules) || rules.length === 0) return str

  const caseSensitive = Boolean(utmTagConfig.case_sensitive)

  for (const rule of rules) {
    const contains = `${rule?.contains ?? ''}`.trim()
    if (!contains) continue
    const replacement = `${rule?.replace ?? ''}`

    if (contains.startsWith('regex:')) {
      try {
        const re = new RegExp(contains.slice(6), caseSensitive ? '' : 'i')
        if (re.test(str)) {
          return str.replace(re, replacement)
        }
      } catch {
        // Ignore invalid regex rules
      }
    } else {
      const matched = caseSensitive
        ? str.includes(contains)
        : str.toLowerCase().includes(contains.toLowerCase())
      if (matched) {
        return replacement
      }
    }
  }

  return str
}

const readCookieUtm = (key) => {
  if (typeof document === 'undefined' || !document.cookie) return ''
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${key}=`))
  return match ? normalizeUtmValue(match.split('=').slice(1).join('=')) : ''
}

const writeCookieUtm = (key, value) => {
  if (typeof document === 'undefined' || !key || value === '') return
  const days = Math.max(1, Math.min(3650, Number(utmTagConfig.cookie_expiry) || 1))
  const maxAge = days * 86400
  const domain = `${utmTagConfig.cookie_domain || ''}`.trim()
  const secure = typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; Secure' : ''
  const domainPart = domain ? `; domain=${domain}` : ''
  document.cookie = `${key}=${encodeURIComponent(value)}; max-age=${maxAge}; path=/; SameSite=Lax${domainPart}${secure}`
}

const resolveDefaultValue = (config) => {
  if (config.key === 'utm_campaign' && saleEventOptions.isSaleEvent && saleEventOptions.saleUtmCampaign) {
    const overriddenDefaultValue = normalizeUtmValue(utmDefaultOverrides?.[config.key])
    if (!overriddenDefaultValue || ['auto-tagging', 'campaign'].includes(overriddenDefaultValue.toLowerCase())) {
      return applyStandardization(saleEventOptions.saleUtmCampaign)
    }
  }

  const overriddenDefaultValue = normalizeUtmValue(utmDefaultOverrides?.[config.key])
  const effectiveDefaultValue = overriddenDefaultValue !== '' ? overriddenDefaultValue : config.defaultValue

  if (config.key === 'utm_site') {
    if (typeof window === 'undefined') {
      return applyStandardization(effectiveDefaultValue)
    }
    return applyStandardization(effectiveDefaultValue || window.location.hostname || '')
  }

  return applyStandardization(effectiveDefaultValue)
}

const readStoredUtms = () => {
  if (typeof window === 'undefined') return {}
  try {
    const rawValue = window.sessionStorage.getItem(UTM_SESSION_STORAGE_KEY)
    if (!rawValue) return {}
    const parsedValue = JSON.parse(rawValue)
    return parsedValue && typeof parsedValue === 'object' ? parsedValue : {}
  } catch {
    return {}
  }
}

const persistStoredUtms = (values) => {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.setItem(UTM_SESSION_STORAGE_KEY, JSON.stringify(values))
  } catch {
    // ignore storage errors
  }

  if (utmTagConfig.storage_type === 'cookie') {
    Object.entries(values).forEach(([key, val]) => {
      const clean = normalizeUtmValue(val)
      if (clean !== '') {
        writeCookieUtm(key, clean)
      }
    })
  }
}

export const cleanTrackedParamsFromUrl = () => {
  if (typeof window === 'undefined' || !utmTagConfig.clean_url) return
  if (!window.history?.replaceState) return

  try {
    const url = new URL(window.location.href)
    let changed = false
    getActiveParamConfigs().forEach(({ key }) => {
      if (url.searchParams.has(key)) {
        url.searchParams.delete(key)
        changed = true
      }
    })
    if (changed) {
      window.history.replaceState(window.history.state, '', url.toString())
    }
  } catch {
    // ignore URL errors
  }
}

export const setUtmDefaultOverrides = (overrides = {}, options = {}) => {
  if (!overrides || typeof overrides !== 'object') return

  saleEventOptions = {
    isSaleEvent: Boolean(options?.isSaleEvent),
    saleCampaignOverride: normalizeUtmValue(options?.saleCampaignOverride),
    saleUtmCampaign: normalizeUtmValue(options?.saleUtmCampaign || options?.saleCampaignOverride),
  }

  utmDefaultOverrides = {
    ...utmDefaultOverrides,
    ...Object.entries(overrides).reduce((acc, [key, value]) => {
      acc[key] = normalizeUtmValue(value)
      return acc
    }, {}),
  }

  const storedValues = readStoredUtms()
  const nextValues = { ...storedValues }
  const isSaleActive = saleEventOptions.isSaleEvent
  const forcedCampaignOverride = isSaleActive && saleEventOptions.saleCampaignOverride !== ''
    ? saleEventOptions.saleCampaignOverride
    : ''

  const isBrevoSource = (normalizeUtmValue(nextValues.utm_source) || '').toLowerCase() === 'brevo'
  const effectiveBrevoCampaign = isSaleActive && isBrevoSource && saleEventOptions.saleUtmCampaign !== ''
    ? saleEventOptions.saleUtmCampaign
    : ''

  const legacyDefaultValuesByKey = {
    utm_campaign: ['auto-tagging', 'campaign'],
    utm_content: ['none'],
    utm_term: ['none'],
  }

  getActiveParamConfigs().forEach((config) => {
    if (config.key === 'utm_campaign') {
      if (effectiveBrevoCampaign !== '') {
        nextValues[config.key] = effectiveBrevoCampaign
        return
      }
      if (forcedCampaignOverride !== '') {
        nextValues[config.key] = forcedCampaignOverride
        return
      }
    }

    const fallbackValue = resolveDefaultValue(config)
    const currentValue = normalizeUtmValue(nextValues[config.key])
    const isLegacyValue = (legacyDefaultValuesByKey[config.key] || []).includes(currentValue.toLowerCase())

    if (currentValue !== '' && !isLegacyValue) {
      nextValues[config.key] = applyStandardization(currentValue)
      return
    }

    if (fallbackValue !== '') {
      nextValues[config.key] = fallbackValue
    }
  })

  persistStoredUtms(nextValues)
}

export const captureUtmParamsFromUrl = (search = '', { allowCleanUrl = true } = {}) => {
  if (typeof window === 'undefined') return {}

  const params = new URLSearchParams(search || window.location.search || '')
  const storedValues = readStoredUtms()
  const nextValues = { ...storedValues }
  let foundAnyInUrl = false

  getActiveParamConfigs().forEach((config) => {
    const rawIncoming = normalizeUtmValue(params.get(config.key))

    if (rawIncoming !== '') {
      foundAnyInUrl = true
      nextValues[config.key] = applyStandardization(rawIncoming)
      return
    }

    if (normalizeUtmValue(nextValues[config.key]) === '') {
      if (utmTagConfig.storage_type === 'cookie') {
        const cookieVal = readCookieUtm(config.key)
        if (cookieVal !== '') {
          nextValues[config.key] = applyStandardization(cookieVal)
          return
        }
      }

      const fallbackValue = resolveDefaultValue(config)
      if (fallbackValue !== '') {
        nextValues[config.key] = fallbackValue
      }
    }
  })

  const isCapturedBrevo = (normalizeUtmValue(nextValues.utm_source) || '').toLowerCase() === 'brevo'
  if (saleEventOptions.isSaleEvent && isCapturedBrevo && saleEventOptions.saleUtmCampaign !== '') {
    nextValues.utm_campaign = saleEventOptions.saleUtmCampaign
  } else if (saleEventOptions.isSaleEvent && saleEventOptions.saleUtmCampaign !== '') {
    const currentCampaign = normalizeUtmValue(nextValues.utm_campaign)
    if (currentCampaign === '' || ['auto-tagging', 'campaign'].includes(currentCampaign.toLowerCase())) {
      nextValues.utm_campaign = saleEventOptions.saleUtmCampaign
    }
  }

  persistStoredUtms(nextValues)

  if (foundAnyInUrl && allowCleanUrl && hasSyncedBackendConfig) {
    cleanTrackedParamsFromUrl()
  }

  return nextValues
}

export const getStoredUtmParams = () => {
  if (typeof window === 'undefined') return {}

  const currentSearch = window.location.search || ''
  const activeParams = getActiveParamConfigs()
  const searchParams = new URLSearchParams(currentSearch)
  const hasUrlUtm = activeParams.some((c) => searchParams.has(c.key))
  if (hasUrlUtm) {
    return captureUtmParamsFromUrl(currentSearch)
  }

  const storedValues = readStoredUtms()
  if (Object.keys(storedValues).length === 0) {
    return captureUtmParamsFromUrl(currentSearch)
  }

  const nextValues = { ...storedValues }

  activeParams.forEach((config) => {
    if (normalizeUtmValue(nextValues[config.key]) === '') {
      const cookieVal = utmTagConfig.storage_type === 'cookie' ? readCookieUtm(config.key) : ''
      if (cookieVal !== '') {
        nextValues[config.key] = applyStandardization(cookieVal)
        return
      }
      const fallbackValue = resolveDefaultValue(config)
      if (fallbackValue !== '') {
        nextValues[config.key] = fallbackValue
      }
    }
  })

  const isStoredBrevo = (normalizeUtmValue(nextValues.utm_source) || '').toLowerCase() === 'brevo'
  if (saleEventOptions.isSaleEvent && isStoredBrevo && saleEventOptions.saleUtmCampaign !== '') {
    nextValues.utm_campaign = saleEventOptions.saleUtmCampaign
  }

  persistStoredUtms(nextValues)
  return nextValues
}

/**
 * Dispatches a tracking event enriched with all active UTM parameters to
 * GA4 (gtag), Meta Pixel (fbq), TikTok (ttq), Clarity, GTM (dataLayer) and DOM CustomEvent.
 */
export const trackUtmEvent = (eventName, extraData = {}) => {
  if (typeof window === 'undefined' || !eventName) return

  const events = Array.isArray(utmTagConfig.custom_events) ? utmTagConfig.custom_events : DEFAULT_UTM_EVENTS
  const isDisabled = events.some((e) => e.event_name === eventName && e.enabled === false)
  if (isDisabled) return

  const eventData = { ...getStoredUtmParams(), ...(extraData && typeof extraData === 'object' ? extraData : {}) }

  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, eventData)
  }
  if (typeof window.fbq === 'function') {
    window.fbq('trackCustom', eventName, eventData)
  }
  if (typeof window.ttq !== 'undefined' && typeof window.ttq.track === 'function') {
    window.ttq.track(eventName, eventData)
  }
  if (typeof window.clarity === 'function') {
    window.clarity('event', eventName)
  }

  window.dataLayer = window.dataLayer || []
  window.dataLayer.push({ event: eventName, ...eventData })

  document.dispatchEvent(new CustomEvent('utm-tag-leben:event', {
    detail: { event: eventName, data: eventData },
  }))
}

if (typeof window !== 'undefined') {
  window.utmTagLeben = {
    track: trackUtmEvent,
    getUTMs: getStoredUtmParams,
  }
}

/**
 * Syncs UTM defaults, UTM Tag & Marcajes config, and Sale Event campaign overrides from backend (/api/v1/site-config).
 */
export const syncUtmConfigFromBackend = async () => {
  if (hasSyncedBackendConfig || typeof window === 'undefined') return
  hasSyncedBackendConfig = true

  try {
    const { data } = await apiFetch('/api/v1/site-config')
    if (!data) return

    const remoteTag = data?.seo?.utm_tag
    if (remoteTag && typeof remoteTag === 'object') {
      utmTagConfig = {
        clean_url: remoteTag.clean_url !== undefined ? Boolean(remoteTag.clean_url) : true,
        cookie_domain: `${remoteTag.cookie_domain ?? ''}`.trim(),
        storage_type: remoteTag.storage_type === 'session' ? 'session' : 'cookie',
        cookie_expiry: Math.max(1, Math.min(3650, Number(remoteTag.cookie_expiry) || 1)),
        extra_params: Array.isArray(remoteTag.extra_params) ? remoteTag.extra_params : [],
        case_sensitive: Boolean(remoteTag.case_sensitive),
        rules: Array.isArray(remoteTag.rules) ? remoteTag.rules : [],
        enable_links: Boolean(remoteTag.enable_links),
        links_selector: `${remoteTag.links_selector ?? ''}`.trim(),
        enable_forms: Boolean(remoteTag.enable_forms),
        forms_selector: `${remoteTag.forms_selector ?? ''}`.trim(),
        custom_events: Array.isArray(remoteTag.custom_events) && remoteTag.custom_events.length > 0
          ? remoteTag.custom_events
          : DEFAULT_UTM_EVENTS,
      }
    }

    const isSale = Boolean(data?.evento_sale)
    const currentChannelSlug = new URLSearchParams(initialPageSearch || window.location.search).get('channel') || 'sale'
    const allowedChannelSlugs = Array.isArray(data?.seo?.sale_utm_campaign_channel_slugs)
      ? data.seo.sale_utm_campaign_channel_slugs
      : null
    const isChannelEligible = !allowedChannelSlugs || allowedChannelSlugs.includes(currentChannelSlug)

    const saleCampaignOverride = isSale && isChannelEligible
      ? (data?.seo?.sale_campaign_override || data?.seo?.sale_event?.utm_campaign || data?.seo?.sale_utm_campaign || null)
      : null

    const saleUtmCampaign = isSale
      ? (data?.seo?.sale_utm_campaign || data?.seo?.sale_campaign_override || data?.seo?.sale_event?.utm_campaign || null)
      : null

    setUtmDefaultOverrides(
      {
        utm_source: data?.seo?.utm_source_default,
        utm_medium: data?.seo?.utm_medium_default,
        utm_campaign: data?.seo?.utm_campaign_default,
        utm_term: data?.seo?.utm_term_default,
        utm_content: data?.seo?.utm_content_default,
        utm_site: data?.seo?.utm_site_default,
      },
      {
        isSaleEvent: isSale,
        saleCampaignOverride,
        saleUtmCampaign,
      }
    )

    // Re-capture initial search so backend extra_params, standardization rules, cookie domain & clean_url apply cleanly
    captureUtmParamsFromUrl(initialPageSearch || window.location.search, { allowCleanUrl: true })
  } finally {
    cleanTrackedParamsFromUrl()
    window.dispatchEvent(new CustomEvent(UTM_CONFIG_READY_EVENT))
  }
}

/**
 * Builds the Cotizar iframe URL injecting UTM parameters from URL/session or backend defaults.
 */
export const buildCotizaUrlWithUtms = (rawUrl) => {
  const normalizedUrl = `${rawUrl ?? ''}`.trim()
  if (!normalizedUrl || typeof window === 'undefined') return normalizedUrl

  try {
    const parsedUrl = new URL(normalizedUrl, window.location.origin)
    const utmParams = getStoredUtmParams()

    Object.entries(utmParams).forEach(([key, rawValue]) => {
      const val = normalizeUtmValue(rawValue)
      if (val !== '') {
        parsedUrl.searchParams.set(key, val)
      }
    })

    return parsedUrl.toString()
  } catch {
    return normalizedUrl
  }
}
