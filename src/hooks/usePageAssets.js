// ============================================================
// usePageAssets — injects per-page custom_css & custom_js from
// /api/v1/pages/{slug} and removes them on unmount / slug change.
// Accepts either an already-fetched apiPage object or a slug string.
// ============================================================

import { useEffect, useState } from 'react'
import { apiFetch } from '../lib/apiFetch.js'

const stripWrapperTags = (code, tag) =>
  String(code || '')
    .trim()
    .replace(new RegExp(`^<${tag}[^>]*>\\s*`, 'i'), '')
    .replace(new RegExp(`\\s*</${tag}>$`, 'i'), '')
    .trim()

export function usePageAssets(pageOrSlug) {
  const isSlug = typeof pageOrSlug === 'string' && pageOrSlug.trim() !== ''
  const [fetchedPage, setFetchedPage] = useState(null)

  useEffect(() => {
    if (!isSlug) {
      setFetchedPage(null)
      return undefined
    }
    let cancelled = false
    apiFetch(`/api/v1/pages/${pageOrSlug.trim()}`).then(({ data, error }) => {
      if (!cancelled && !error && data) {
        setFetchedPage(data)
      }
    })
    return () => {
      cancelled = true
    }
  }, [isSlug, pageOrSlug])

  const page = isSlug ? fetchedPage : pageOrSlug
  const slug = page?.slug || (isSlug ? pageOrSlug : 'page')
  const css = stripWrapperTags(page?.custom_css, 'style')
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
