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

const VALID_BTN_VARIANTS = new Set([
  'danger', 'primary', 'secondary', 'dark', 'light', 'success', 'warning', 'info', 'link',
  'outline-danger', 'outline-primary', 'outline-secondary', 'outline-dark', 'outline-light',
  'outline-success', 'outline-warning', 'outline-info',
])

export function btnVariantClass(variant, fallback = 'btn-danger') {
  const key = String(variant || '').trim().toLowerCase()
  return VALID_BTN_VARIANTS.has(key) ? `btn-${key}` : fallback
}
