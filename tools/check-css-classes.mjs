import fs from 'node:fs'
import path from 'node:path'
import * as sass from 'sass'

const root = process.cwd()

// Clases usadas como anclas JS/GSAP o de terceros sin definición en Bootstrap/SCSS
const ALLOWLIST = new Set([
  'slide',
  'lb-parallax-text',
  'lb-cta',
  'lb-turnstile-wrapper',
  'lb-buscador-card-body',
  'lb-corporate-strip',
  'lb-navbar__logo',
  'lb-navbar__links-mobile',
  'lb-proj-info',
  'lb-proj-price',
  'lb-share-btn',
  'lb-share-modal',
  'lb-proj-det-cot-filters',
  'lb-proj-det-cot-empty-alert',
  'lb-proj-det-cot-no-results',
  'lb-proj-det-cot-detail-item',
  'lb-proj-det-cot-price-row',
  'lb-proj-det-cot-thumbs',
  'lb-proj-det-table-hdr',
  'lb-inn-team-agents__left',
  'lb-inn-interiorismo__designer-content',
  'lb-inn-section__eyebrow',
  'lb-inn-map__pin-inn-img',
  'lb-window-viewer',
  'lb-window-viewer__canvas',
  'lb-multiselect-item',
  'lb-diff-bg-logo',
  'lb-diff-pareja',
  'lb-brokers-registration__title',
  'lb-cookies-page',
  'lb-dashboard',
  'lb-dashboard__tier-step-icon',
  'lb-dashboard__tier-step-range',
  'img-logo',
  'lb-bs-modal',
])

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full, out)
    else out.push(full)
  }
  return out
}

const extractCssClasses = (css) =>
  new Set(
    [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/\.(-?[a-zA-Z_][\w-]*)/g)].map((m) => m[1])
  )

const bsCss = fs.readFileSync(path.join(root, 'node_modules/bootstrap/dist/css/bootstrap.css'), 'utf8')
const compiled = sass.compile(path.join(root, 'src/styles/main.scss'), {
  loadPaths: [path.join(root, 'node_modules')],
  quietDeps: true,
  logger: sass.Logger.silent,
}).css

const validClasses = new Set([...extractCssClasses(bsCss), ...extractCssClasses(compiled)])
const jsxFiles = walk(path.join(root, 'src')).filter(
  (f) => /\.(jsx|js)$/.test(f) && !f.includes(`${path.sep}icons${path.sep}`)
)

const errors = []

for (const file of jsxFiles) {
  const rel = path.relative(root, file)
  const content = fs.readFileSync(file, 'utf8')
  const matches = content.matchAll(/className=(?:"([^"]*)"|'([^']*)'|\{`([^`]*)`\}|\{([^}]*)\})/g)
  for (const m of matches) {
    const strings = m[4]
      ? [...m[4].matchAll(/['"`]([^'"`]*)['"`]/g)].map((x) => x[1])
      : [(m[1] || m[2] || m[3] || '').replace(/\$\{[^}]*\}/g, ' ')]
    for (const s of strings) {
      for (const token of s.split(/\s+/)) {
        if (
          /^[a-zA-Z][\w-]*$/.test(token) &&
          !token.endsWith('-') &&
          !validClasses.has(token) &&
          !ALLOWLIST.has(token)
        ) {
          errors.push(`${rel}: clase inexistente "${token}"`)
        }
      }
    }
  }
}

if (errors.length > 0) {
  console.error('Clases CSS sin definición en Bootstrap ni SCSS:\n' + errors.join('\n'))
  process.exit(1)
}

console.log(`check:css OK (${jsxFiles.length} archivos verificados, 0 clases fantasma)`)
