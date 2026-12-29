/**
 * Sanitizes CMS-provided CSS class strings so only valid class tokens
 * (letters, digits, hyphens, underscores, spaces) are injected into className.
 */
export function sanitizeCssClass(value) {
  if (!value || typeof value !== 'string') return ''
  return value.replace(/[^a-zA-Z0-9_\-\s]/g, '').replace(/\s+/g, ' ').trim()
}

export function joinCssClasses(...classes) {
  return classes.map((c) => (typeof c === 'string' ? c.trim() : '')).filter(Boolean).join(' ')
}
