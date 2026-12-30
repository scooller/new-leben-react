import { useEffect, useState } from 'react'
import { Mail } from 'lucide-react'
import { apiFetch, resolveApiUrl } from '../../lib/apiFetch.js'
import { WhatsAppIcon } from '../icons/whatsapp.jsx'

const advisorsCache = new Map()

const hasProjectType = (project, tipo) => {
  const target = String(tipo || '').trim().toLowerCase()
  if (!target) return true
  const raw = project?.tipo
  if (Array.isArray(raw)) return raw.some((t) => String(t).toLowerCase() === target)
  if (typeof raw === 'string') return raw.toLowerCase().includes(target)
  return false
}

const parseIdList = (raw = '') =>
  String(raw || '')
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean)

async function fetchAdvisorsByType(tipo = '') {
  const key = String(tipo || '').trim().toLowerCase()
  const cacheKey = key || '__all__'
  if (advisorsCache.has(cacheKey)) return advisorsCache.get(cacheKey)

  const endpoint = key ? `/api/v1/asesores?tipo=${encodeURIComponent(key)}` : '/api/v1/asesores'
  const { data: rows, error } = await apiFetch(endpoint)
  if (!error && Array.isArray(rows) && rows.length > 0) {
    advisorsCache.set(cacheKey, rows)
    return rows
  }

  const { data: sourceProjects } = await apiFetch('/api/v1/proyectos?perPage=100&campos=id,name,slug,comuna,tipo,sort_order')
  const matchedProjects = Array.isArray(sourceProjects)
    ? sourceProjects.filter((p) => hasProjectType(p, key))
    : []

  if (matchedProjects.length === 0) {
    advisorsCache.set(cacheKey, [])
    return []
  }

  const results = await Promise.all(
    matchedProjects.map((p) =>
      apiFetch(`/api/v1/proyectos/${p.id}?include_asesores=1`).then(({ data: detail }) => ({
        project: p,
        asesores: Array.isArray(detail?.asesores) ? detail.asesores : [],
      }))
    )
  )

  const byKey = new Map()
  for (const { project, asesores } of results) {
    for (const a of asesores) {
      const idKey = a.id || a.email || a.full_name || a.name
      if (!idKey) continue
      const existing = byKey.get(idKey)
      const projEntry = { id: project.id, name: project.name, slug: project.slug, comuna: project.comuna }
      if (existing) {
        if (!existing.proyectos.some((ep) => ep.id === project.id)) {
          existing.proyectos.push(projEntry)
        }
      } else {
        byKey.set(idKey, {
          id: a.id || idKey,
          full_name: a.full_name || [a.first_name, a.last_name].filter(Boolean).join(' ') || a.name || '',
          email: a.email || '',
          whatsapp_owner: a.whatsapp_owner || a.phone || '',
          whatsapp_url: a.whatsapp_url || null,
          avatar_url: a.resolved_avatar_url || a.avatar_url || a.avatar || '',
          proyectos: [projEntry],
        })
      }
    }
  }

  const list = Array.from(byKey.values()).sort((a, b) => a.full_name.localeCompare(b.full_name, 'es'))
  advisorsCache.set(cacheKey, list)
  return list
}

const COLS_CLASS = {
  1: 'row-cols-1',
  2: 'row-cols-1 row-cols-sm-2',
  3: 'row-cols-1 row-cols-sm-2 row-cols-lg-3',
}

function AdvisorsShortcode({ tipo = '', cols = 2, includeIds = [], excludeIds = [] }) {
  const cacheKey = String(tipo || '').trim().toLowerCase() || '__all__'
  const [advisors, setAdvisors] = useState(() => advisorsCache.get(cacheKey) || [])
  const [loading, setLoading] = useState(() => !advisorsCache.has(cacheKey))

  useEffect(() => {
    let cancelled = false
    if (advisorsCache.has(cacheKey)) {
      setAdvisors(advisorsCache.get(cacheKey))
      setLoading(false)
      return undefined
    }
    setLoading(true)
    fetchAdvisorsByType(tipo).then((list) => {
      if (cancelled) return
      setAdvisors(list)
      setLoading(false)
    })
    return () => { cancelled = true }
  }, [tipo, cacheKey])

  if (loading) {
    return (
      <div className="d-flex align-items-center justify-content-center py-3 my-2">
        <div className="spinner-border spinner-border-sm text-danger" role="status">
          <span className="visually-hidden">Cargando ejecutivos...</span>
        </div>
      </div>
    )
  }

  let visibleAdvisors = advisors
  if (includeIds.length > 0) {
    const byId = new Map(visibleAdvisors.map((a) => [String(a.id), a]))
    visibleAdvisors = includeIds.map((id) => byId.get(id)).filter(Boolean)
  }
  if (excludeIds.length > 0) {
    const excluded = new Set(excludeIds)
    visibleAdvisors = visibleAdvisors.filter((a) => !excluded.has(String(a.id)))
  }

  if (visibleAdvisors.length === 0) return null

  const gridCols = COLS_CLASS[cols] || COLS_CLASS[2]

  return (
    <div className={`row ${gridCols} g-3 my-3 text-start`}>
      {visibleAdvisors.map((advisor) => {
        const waDigits = String(advisor.whatsapp_owner || '').replace(/\D/g, '')
        const waHref = advisor.whatsapp_url
          || (waDigits ? `https://wa.me/${waDigits}?text=${encodeURIComponent(`Hola ${advisor.full_name}, me gustaría recibir asesoría de Leben.`)}` : '')
        const avatarSrc = advisor.avatar_url ? resolveApiUrl(advisor.avatar_url) : ''
        const initials = String(advisor.full_name || '')
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 2)
          .map((w) => w[0]?.toUpperCase() || '')
          .join('')

        return (
          <div key={advisor.id} className="col">
            <div className="bg-transparent border border-secondary border-opacity-25 rounded-3 p-3 h-100 d-flex align-items-center gap-3">
              {avatarSrc ? (
                <img
                  src={avatarSrc}
                  alt={advisor.full_name}
                  width={72}
                  height={72}
                  loading="lazy"
                  decoding="async"
                  className="rounded-circle object-fit-cover flex-shrink-0"
                  style={{ width: '72px', height: '72px' }}
                />
              ) : (
                <div
                  className="rounded-circle bg-secondary bg-opacity-25 fw-semibold d-flex align-items-center justify-content-center flex-shrink-0"
                  style={{ width: '72px', height: '72px' }}
                  aria-hidden="true"
                >
                  {initials || 'LI'}
                </div>
              )}
              <div className="flex-grow-1 min-w-0 text-center d-flex flex-column gap-2">
                <p className="fw-medium mb-0 lh-sm">{advisor.full_name}</p>
                {waHref && (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary btn-sm w-100 text-nowrap d-inline-flex align-items-center justify-content-center gap-2"
                  >
                    <WhatsAppIcon size={15} className="flex-shrink-0" />
                    <span>WhatsApp</span>
                  </a>
                )}
                {advisor.email && (
                  <a
                    href={`mailto:${advisor.email}`}
                    className="btn btn-danger btn-sm w-100 text-nowrap d-inline-flex align-items-center justify-content-center gap-2"
                  >
                    <Mail size={15} className="flex-shrink-0" aria-hidden="true" />
                    <span>Escríbeme</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

const SHORTCODE_RE = /(?:<p[^>]*>\s*)?\[(ejecutivos_invest|ejecutivos|btns[-_]cta)(\s+[^\]]*)?\](?:\s*<\/p>)?/gi
const CTA_SHORTCODE_RE = /\[btns[-_]cta(?:\s+[^\]]*)?\]/i

const ALIGN_CLASS = {
  left: 'd-flex justify-content-start text-start',
  center: 'd-flex justify-content-center text-center',
  right: 'd-flex justify-content-end text-end',
}

export function hasCtaShortcode(html) {
  return typeof html === 'string' && CTA_SHORTCODE_RE.test(html)
}

function parseShortcodeAttrs(raw = '') {
  const decoded = raw
    .replace(/&quot;|&#34;|&ldquo;|&rdquo;|&#8220;|&#8221;|[\u201C\u201D]/g, '"')
    .replace(/&#039;|&#39;|&apos;|&lsquo;|&rsquo;|&#8216;|&#8217;|[\u2018\u2019]/g, "'")
  const attrs = {}
  const re = /([a-z_]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s\]]+))/gi
  let m
  while ((m = re.exec(decoded)) !== null) {
    attrs[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? ''
  }
  return attrs
}

export default function CmsRichContent({ html, className = 'lb-wysiwyg-content', style, ctaSlot = null }) {
  if (!html || typeof html !== 'string') return null

  const parts = []
  let lastIndex = 0
  let match
  SHORTCODE_RE.lastIndex = 0

  while ((match = SHORTCODE_RE.exec(html)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: 'html', value: html.slice(lastIndex, match.index) })
    }
    const tag = match[1].toLowerCase()
    const attrs = parseShortcodeAttrs(match[2] || '')
    if (tag === 'btns-cta' || tag === 'btns_cta') {
      const align = String(attrs.align || '').trim().toLowerCase()
      parts.push({ type: 'cta', align: ALIGN_CLASS[align] ? align : '' })
    } else {
      const includeIds = parseIdList(attrs.si)
      const excludeIds = parseIdList(attrs.no)
      const tipo = tag === 'ejecutivos_invest'
        ? 'invest'
        : (attrs.tipo !== undefined ? attrs.tipo : (includeIds.length > 0 ? '' : 'invest'))
      const cols = Number.parseInt(attrs.cols || '2', 10) || 2
      parts.push({ type: 'advisors', tipo, cols, includeIds, excludeIds })
    }
    lastIndex = SHORTCODE_RE.lastIndex
  }

  if (parts.length === 0) {
    return <div className={className} style={style} dangerouslySetInnerHTML={{ __html: html }} />
  }

  if (lastIndex < html.length) {
    parts.push({ type: 'html', value: html.slice(lastIndex) })
  }

  return (
    <>
      {parts.map((part, idx) => {
        if (part.type === 'cta') {
          if (!ctaSlot) return null
          if (typeof ctaSlot === 'function') {
            return <div key={`cta-${idx}`}>{ctaSlot(part.align)}</div>
          }
          const alignClass = ALIGN_CLASS[part.align] || ''
          return (
            <div key={`cta-${idx}`} className={alignClass ? `my-3 ${alignClass}` : 'my-3'}>
              {ctaSlot}
            </div>
          )
        }
        if (part.type === 'advisors') {
          return (
            <AdvisorsShortcode
              key={`sc-${idx}`}
              tipo={part.tipo}
              cols={part.cols}
              includeIds={part.includeIds}
              excludeIds={part.excludeIds}
            />
          )
        }
        const hasText = part.value.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim() !== ''
        if (!hasText) return null
        return <div key={`html-${idx}`} className={className} style={style} dangerouslySetInnerHTML={{ __html: part.value }} />
      })}
    </>
  )
}
