// ============================================================
// usePageAssets — injects per-page custom_css & custom_js from
// /api/v1/pages/{slug} and removes them on unmount / slug change.
// Uses stale-while-revalidate localStorage cache so hero images
// and page metadata paint on frame 0 without waiting for the API.
// ============================================================

import { useEffect, useState } from 'react'
import { apiFetch } from '../lib/apiFetch.js'

const PAGE_CACHE_PREFIX = 'lb_page_cache:'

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

export function usePageAssets(pageOrSlug) {
  const isSlug = typeof pageOrSlug === 'string' && pageOrSlug.trim() !== ''
  const cleanSlug = isSlug ? pageOrSlug.trim() : ''
  const [fetchedPage, setFetchedPage] = useState(() => (isSlug ? readCachedPage(cleanSlug) : null))

  useEffect(() => {
    if (!isSlug) {
      setFetchedPage(null)
      return undefined
    }
    setFetchedPage(readCachedPage(cleanSlug))
    let cancelled = false
    apiFetch(`/api/v1/pages/${cleanSlug}`).then(({ data, error }) => {
      if (!cancelled && !error && data) {
        writeCachedPage(cleanSlug, data)
        setFetchedPage(data)
      }
    })
    return () => {
      cancelled = true
    }
  }, [isSlug, cleanSlug])

  const page = isSlug ? fetchedPage : pageOrSlug
  const slug = page?.slug || (isSlug ? cleanSlug : 'page')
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

  return page
}
