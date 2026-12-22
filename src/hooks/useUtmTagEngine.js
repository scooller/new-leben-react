import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import {
  UTM_CONFIG_READY_EVENT,
  getActiveParamConfigs,
  getStoredUtmParams,
  getUtmTagConfig,
  trackUtmEvent,
} from '../lib/utmSession.js'

function appendUTMsToSearchParams(searchParams, utmValues, keys) {
  if (keys.some((key) => searchParams.has(key))) return false
  keys.forEach((key) => {
    const val = utmValues[key]
    if (val) searchParams.set(key, val)
  })
  return true
}

function addUTMToHash(hash, utmValues, keys) {
  const parts = hash.substring(1).split('?')
  const params = new URLSearchParams(parts[1] || '')
  if (!appendUTMsToSearchParams(params, utmValues, keys)) return hash
  const query = params.toString()
  return query ? `#${parts[0]}?${query}` : `#${parts[0]}`
}

function addUTMToURL(rawUrl, utmValues, keys) {
  try {
    if (rawUrl.startsWith('#')) return addUTMToHash(rawUrl, utmValues, keys)
    const urlObj = new URL(rawUrl, window.location.origin)
    if (urlObj.hash && urlObj.origin === window.location.origin && urlObj.pathname === window.location.pathname) {
      return addUTMToHash(urlObj.hash, utmValues, keys)
    }
    if (!appendUTMsToSearchParams(urlObj.searchParams, utmValues, keys)) return rawUrl
    return urlObj.toString()
  } catch {
    return rawUrl
  }
}

/**
 * Runs the UTM Tag Leben runtime engine in React SPA:
 * - Optional UTM injection into matching links/buttons and forms (with MutationObserver)
 * - Custom event tracking (pageview on SPA navigation, delegated click/submit, and [data-utm-event])
 */
export function useUtmTagEngine() {
  const location = useLocation()
  const [configVersion, setConfigVersion] = useState(0)
  const lastPageviewPathRef = useRef(null)

  useEffect(() => {
    const onReady = () => setConfigVersion((v) => v + 1)
    window.addEventListener(UTM_CONFIG_READY_EVENT, onReady)
    return () => window.removeEventListener(UTM_CONFIG_READY_EVENT, onReady)
  }, [])

  // 1. Pageview triggers on SPA route change
  useEffect(() => {
    if (typeof window === 'undefined') return
    const pathname = location.pathname || '/'
    if (lastPageviewPathRef.current === pathname) return
    lastPageviewPathRef.current = pathname

    const config = getUtmTagConfig()
    const events = Array.isArray(config.custom_events) ? config.custom_events : []
    events.forEach((ev) => {
      if (!ev?.enabled || ev.trigger !== 'pageview' || !ev.event_name) return
      if (!ev.selector || pathname.includes(ev.selector)) {
        trackUtmEvent(ev.event_name, { page_path: pathname })
      }
    })
  }, [location.pathname, configVersion])

  // 2. Delegated click & submit listeners
  useEffect(() => {
    if (typeof document === 'undefined') return
    const config = getUtmTagConfig()
    const activeEvents = (Array.isArray(config.custom_events) ? config.custom_events : [])
      .filter((ev) => ev?.enabled && ev.event_name)

    const onClick = (e) => {
      if (!(e.target instanceof Element)) return

      const attrEl = e.target.closest('[data-utm-event]')
      const attrEvent = attrEl?.getAttribute('data-utm-event')?.trim()
      if (attrEvent) {
        trackUtmEvent(attrEvent)
      }

      activeEvents.forEach((ev) => {
        if (ev.trigger !== 'click' || !ev.selector) return
        // Avoid double firing when the matched selector is the same [data-utm-event] already tracked above
        if (attrEvent && attrEvent === ev.event_name) return
        try {
          if (e.target.closest(ev.selector)) {
            trackUtmEvent(ev.event_name)
          }
        } catch {
          // Ignore invalid CSS selectors
        }
      })
    }

    const onSubmit = (e) => {
      if (!(e.target instanceof Element)) return
      activeEvents.forEach((ev) => {
        if (ev.trigger !== 'submit' || !ev.selector) return
        try {
          if (e.target.matches(ev.selector)) {
            trackUtmEvent(ev.event_name)
          }
        } catch {
          // Ignore invalid CSS selectors
        }
      })
    }

    document.addEventListener('click', onClick, true)
    document.addEventListener('submit', onSubmit, true)
    return () => {
      document.removeEventListener('click', onClick, true)
      document.removeEventListener('submit', onSubmit, true)
    }
  }, [configVersion])

  // 3. Links & Forms UTM injection (only active when enabled in SiteSettings)
  useEffect(() => {
    if (typeof document === 'undefined') return
    const config = getUtmTagConfig()
    const doLinks = Boolean(config.enable_links && config.links_selector)
    const doForms = Boolean(config.enable_forms && config.forms_selector)
    if (!doLinks && !doForms) return

    const linkSelectors = doLinks
      ? config.links_selector.split(',').map((s) => s.trim()).filter(Boolean)
      : []

    const applyDomInjections = () => {
      const paramConfigs = getActiveParamConfigs()
      const utmValues = getStoredUtmParams()
      const keys = paramConfigs.map((p) => p.key)

      if (linkSelectors.length > 0) {
        linkSelectors.forEach((selector) => {
          let elements
          try {
            elements = document.querySelectorAll(selector)
          } catch {
            return
          }
          elements.forEach((el) => {
            if (el.dataset?.utmDone) return
            if (el.href) {
              el.href = addUTMToURL(el.href, utmValues, keys)
            } else if (el.dataset?.href) {
              el.dataset.href = addUTMToURL(el.dataset.href, utmValues, keys)
            }
            if (el.dataset) el.dataset.utmDone = '1'
          })
        })
      }

      if (doForms) {
        let forms
        try {
          forms = document.querySelectorAll(config.forms_selector)
        } catch {
          return
        }
        forms.forEach((form) => {
          paramConfigs.forEach(({ key, replace }) => {
            const val = utmValues[key]
            if (!val) return
            const escaped = typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(key) : key
            const existing = form.querySelector(`input[name="${escaped}"]`)
            if (!existing) {
              const input = document.createElement('input')
              input.type = 'hidden'
              input.name = key
              input.value = val
              form.appendChild(input)
            } else if (replace) {
              existing.value = val
            }
          })
        })
      }
    }

    applyDomInjections()

    let rafId = null
    const observer = new MutationObserver((mutations) => {
      if (rafId !== null) return
      if (!mutations.some((m) => m.addedNodes.length > 0)) return
      rafId = requestAnimationFrame(() => {
        rafId = null
        applyDomInjections()
      })
    })

    if (document.body) {
      observer.observe(document.body, { childList: true, subtree: true })
    }

    return () => {
      observer.disconnect()
      if (rafId !== null) cancelAnimationFrame(rafId)
    }
  }, [configVersion, location.pathname])
}
