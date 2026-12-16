import { useEffect, useRef } from 'react'
import { useSelector } from 'react-redux'
import { apiFetch } from '../lib/apiFetch.js'

const GA_ID = import.meta.env.VITE_GA_ID || ''
const PIXEL_ID = import.meta.env.VITE_META_PIXEL_ID || ''
const ENV_GTM_ID = (import.meta.env.VITE_GTM_ID || '').trim()
const ENV_STAPE_URL = (import.meta.env.VITE_STAPE_SERVER_URL || '').trim().replace(/\/+$/, '')
const ENV_STAPE_CONTAINER_ID = (import.meta.env.VITE_STAPE_CONTAINER_ID || '').trim()
const ENV_STAPE_COOKIE_KEEPER = import.meta.env.VITE_STAPE_COOKIE_KEEPER === 'true'

const GTM_SCRIPT_ID = 'leben-gtm-script'
const SAFARI_16_4_RE = /Version\/([0-9._]+)(.*Mobile)?.*Safari.*/

function getCookie(name) {
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`))
  return match ? match[1] : ''
}

function setSbpCookie() {
  let val = getCookie('_sbp')
  if (!val) {
    val = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`
    const secure = window.location.protocol === 'https:' ? '; Secure' : ''
    document.cookie = `_sbp=${val}; max-age=63072000; path=/; SameSite=Lax${secure}`
  }
  return val
}

function deleteSbpCookie() {
  if (getCookie('_sbp')) {
    document.cookie = '_sbp=; max-age=0; path=/; SameSite=Lax'
  }
}

function buildStapeGtmSrc({ gtmId, serverUrl, containerId, cookieKeeper }) {
  const host = serverUrl || 'https://www.googletagmanager.com'
  if (serverUrl && containerId) {
    let loaderId = containerId
    let bi = ''
    if (cookieKeeper) {
      try {
        const m = SAFARI_16_4_RE.exec(navigator.userAgent)
        const sbp = m && parseFloat(m[1]) >= 16.4 ? getCookie('_sbp') : ''
        if (sbp) {
          loaderId = loaderId.length > 8 ? loaderId.replace(/([a-z]{8})$/, 'kp$1') : `kp${loaderId}`
          bi = `&bi=${encodeURIComponent(sbp)}`
        }
      } catch {
        // Ignore restricted storage/UA environments
      }
    }
    const encoded = encodeURIComponent(window.btoa(`id=${gtmId}`))
    return `${serverUrl}/${loaderId}.js?p=${encoded}&tl=dr${bi}`
  }
  return `${host}/gtm.js?id=${encodeURIComponent(gtmId)}`
}

function injectGtm(config) {
  if (!config.gtmId || document.getElementById(GTM_SCRIPT_ID)) return
  window.dataLayer = window.dataLayer || []
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
  const script = document.createElement('script')
  script.id = GTM_SCRIPT_ID
  script.async = true
  script.src = buildStapeGtmSrc(config)
  document.head.appendChild(script)
}

/**
 * Initializes and dynamically updates Google Consent Mode v2 and Meta Pixel Consent
 * in strict compliance with Chilean Data Protection Law (Ley 21.719).
 *
 * Privacy & Anonymity Strategy:
 * 1. Default State: All tracking storage is DENIED.
 * 2. Google Consent Mode v2 (Cookieless Pings):
 *    - GA4 script is initialized with 'analytics_storage: denied' and 'anonymize_ip: true'.
 *    - In this state, Google Analytics DOES NOT write or read cookies on the user's device.
 *    - It sends anonymous, cookieless pings that enable Google's behavioral modeling
 *      (preserving aggregate site traffic metrics without identifying individual users).
 * 3. Opt-in: When user accepts, consent is updated to 'granted' enabling persistent cookies.
 * 4. Meta Pixel: Strictly opt-in only. Zero network requests or tracking until marketing consent is granted.
 */
export function useTrackingConsent() {
  const { preferences, hasInteracted } = useSelector((state) => state.cookie)
  const isGaInjected = useRef(false)
  const isPixelInjected = useRef(false)
  const cookieKeeperEnabled = useRef(ENV_STAPE_COOKIE_KEEPER)

  // 1. Initial Setup: Establish stub objects, set default consent to DENIED, and mount GTM (Stape sGTM) / GA4
  useEffect(() => {
    if (typeof window === 'undefined') return

    // Ensure dataLayer and gtag exist
    window.dataLayer = window.dataLayer || []
    if (!window.gtag) {
      window.gtag = function () {
        window.dataLayer.push(arguments)
      }
    }

    // Ensure fbq stub exists
    if (!window.fbq) {
      const fbq = function () {
        if (fbq.callMethod) {
          fbq.callMethod.apply(fbq, arguments)
        } else {
          fbq.queue.push(arguments)
        }
      }
      fbq.push = fbq
      fbq.loaded = true
      fbq.version = '2.0'
      fbq.queue = []
      window.fbq = fbq
    }

    // Ley 21.719 requirement: Default to DENIED for all non-essential storage
    window.gtag('consent', 'default', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      wait_for_update: 500,
    })
    window.fbq('consent', 'revoke')

    // Load GTM via Stape sGTM from /api/v1/site-config (with .env fallback)
    let cancelled = false
    apiFetch('/api/v1/site-config').then(({ data }) => {
      if (cancelled) return
      const seo = data?.seo || {}
      const gtmId = (seo.tag_manager_id || ENV_GTM_ID).trim()
      const serverUrl = (seo.stape_server_url || ENV_STAPE_URL).trim().replace(/\/+$/, '')
      const containerId = (seo.stape_container_id || ENV_STAPE_CONTAINER_ID).trim()
      const cookieKeeper = Boolean(seo.stape_cookie_keeper ?? ENV_STAPE_COOKIE_KEEPER)
      cookieKeeperEnabled.current = cookieKeeper
      if (gtmId) {
        injectGtm({ gtmId, serverUrl, containerId, cookieKeeper })
      }
    })

    // Mount GA4 script in Cookieless Mode if GA_ID is configured
    // This transmits anonymous pings (no cookies written) so aggregate traffic data is not lost
    if (GA_ID && !isGaInjected.current) {
      const script = document.createElement('script')
      script.async = true
      script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`
      document.head.appendChild(script)

      window.gtag('js', new Date())
      window.gtag('config', GA_ID, {
        anonymize_ip: true,
        send_page_view: true,
      })
      isGaInjected.current = true
    }

    return () => {
      cancelled = true
    }
  }, [])

  // 2. React to consent changes (Granular update)
  useEffect(() => {
    if (typeof window === 'undefined' || !window.gtag || !window.fbq) return

    const { analytics = false, marketing = false } = preferences || {}

    // --- Google Consent Mode v2 Update ---
    window.gtag('consent', 'update', {
      analytics_storage: analytics ? 'granted' : 'denied',
      ad_storage: marketing ? 'granted' : 'denied',
      ad_user_data: marketing ? 'granted' : 'denied',
      ad_personalization: marketing ? 'granted' : 'denied',
    })

    // --- Stape Cookie Keeper (_sbp) under Ley 21.719 consent ---
    if (cookieKeeperEnabled.current && (analytics || marketing)) {
      setSbpCookie()
    } else {
      deleteSbpCookie()
    }

    // --- Meta Pixel Consent Update ---
    if (marketing) {
      window.fbq('consent', 'grant')

      // Dynamically inject Meta script only once marketing consent is explicitly granted
      if (PIXEL_ID && !isPixelInjected.current) {
        const script = document.createElement('script')
        script.async = true
        script.src = 'https://connect.facebook.net/en_US/fbevents.js'
        document.head.appendChild(script)

        window.fbq('init', PIXEL_ID)
        window.fbq('track', 'PageView')
        isPixelInjected.current = true
      }
    } else {
      window.fbq('consent', 'revoke')
    }

    // Broadcast standard event for custom tags or mailing trackers
    window.dispatchEvent(
      new CustomEvent('leben:consent-updated', {
        detail: { preferences, hasInteracted },
      })
    )
  }, [preferences, hasInteracted])
}
