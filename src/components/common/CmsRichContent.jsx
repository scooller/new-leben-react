import { useEffect, useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import { apiFetch, fetchProjectsCatalog, resolveApiUrl } from '../../lib/apiFetch.js'
import { joinCssClasses, sanitizeCssClass } from '../../lib/cssClass.js'
import { formatComuna, mapApiProject, matchComuna, sortProjectsByCustomOrder } from '../../lib/projectUtils.js'
import { footerContent } from '../../data/content.js'
import { WhatsAppIcon } from '../icons/whatsapp.jsx'
import ButtonIcon from './ButtonIcon.jsx'

const advisorsCache = new Map()
let siteConfigPromise = null
let siteConfigCache = null

function fetchSiteConfigCached() {
  if (siteConfigCache) return Promise.resolve(siteConfigCache)
  if (!siteConfigPromise) {
    siteConfigPromise = apiFetch('/api/v1/site-config').then(({ data, error }) => {
      siteConfigCache = (!error && data) ? data : {}
      return siteConfigCache
    })
  }
  return siteConfigPromise
}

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

const isSafeHref = (url = '') => {
  const trimmed = String(url || '').trim()
  if (!trimmed) return false
  return /^(#|\/|https?:\/\/|mailto:|tel:)/i.test(trimmed)
}

function toVideoEmbed(rawUrl = '') {
  const url = String(rawUrl || '').trim()
  if (!url) return null

  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/)
  if (yt) return { type: 'iframe', src: `https://www.youtube-nocookie.com/embed/${yt[1]}` }

  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  if (vimeo) return { type: 'iframe', src: `https://player.vimeo.com/video/${vimeo[1]}` }

  if (/^(\/|https?:\/\/)/i.test(url)) {
    return { type: 'video', src: resolveApiUrl(url) }
  }
  return null
}

function toMapEmbedUrl(rawUrl = '') {
  const val = String(rawUrl || '').trim()
  if (!val) return ''
  if (/^https?:\/\//i.test(val)) return val
  return `https://maps.google.com/maps?q=${encodeURIComponent(val)}&t=&z=16&ie=UTF8&iwloc=&output=embed`
}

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

const RATIO_CLASS = {
  '16x9': 'ratio-16x9',
  '4x3': 'ratio-4x3',
  '1x1': 'ratio-1x1',
  '21x9': 'ratio-21x9',
}

const BTN_VARIANTS = new Set([
  'danger',
  'secondary',
  'dark',
  'light',
  'primary',
  'success',
  'outline-danger',
  'outline-light',
  'outline-dark',
  'outline-secondary',
])

const ALERT_VARIANTS = new Set(['danger', 'dark', 'light', 'info', 'warning', 'success', 'secondary'])

function AdvisorsShortcode({ tipo = '', cols = 2, includeIds = [], excludeIds = [], customClass = '' }) {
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
    <div className={joinCssClasses(`row ${gridCols} g-3 my-3 text-start`, customClass)}>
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

function WhatsappShortcode({ texto = 'WhatsApp', mensaje = '', numero = '', customClass = '' }) {
  const [config, setConfig] = useState(siteConfigCache)

  useEffect(() => {
    if (numero || config) return undefined
    let cancelled = false
    fetchSiteConfigCached().then((data) => {
      if (!cancelled) setConfig(data)
    })
    return () => { cancelled = true }
  }, [numero, config])

  const rawPhone = numero || config?.company?.phone || config?.contact?.phone || footerContent.phone
  const digits = String(rawPhone || '').replace(/\D/g, '')
  if (!digits) return null

  const waHref = `https://wa.me/${digits}${mensaje ? `?text=${encodeURIComponent(mensaje)}` : ''}`

  return (
    <div className="my-2">
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        className={joinCssClasses(
          'btn btn-success fw-semibold px-4 py-2 rounded-3 d-inline-flex align-items-center justify-content-center gap-2',
          customClass
        )}
      >
        <WhatsAppIcon size={16} className="flex-shrink-0" />
        <span>{texto || 'WhatsApp'}</span>
      </a>
    </div>
  )
}

function ContactoShortcode({ campos = [], customClass = '' }) {
  const [config, setConfig] = useState(siteConfigCache)

  useEffect(() => {
    if (config) return undefined
    let cancelled = false
    fetchSiteConfigCached().then((data) => {
      if (!cancelled) setConfig(data)
    })
    return () => { cancelled = true }
  }, [config])

  const company = config?.company
  const street = company?.address?.street?.trim() || footerContent.address.street.trim()
  const city = company?.address?.city?.trim() || footerContent.address.city.trim()
  const email = company?.email || config?.contact?.email || footerContent.email
  const phone = company?.phone || config?.contact?.phone || footerContent.phone
  const phoneDigits = String(phone || '').replace(/\D/g, '')
  const schedule = Array.isArray(company?.schedule) && company.schedule.length > 0
    ? company.schedule
    : footerContent.schedule
  const fullAddress = [street, city].filter(Boolean).join(', ')

  const activeFields = campos.length > 0
    ? campos.map((c) => c.toLowerCase())
    : ['telefono', 'email', 'direccion', 'horario']

  return (
    <ul className={joinCssClasses('list-unstyled d-flex flex-column gap-2 my-3 text-start', customClass)}>
      {activeFields.map((field) => {
        if ((field === 'telefono' || field === 'teléfono') && phone) {
          return (
            <li key={field} className="d-flex align-items-center gap-2">
              <Phone size={16} className="text-danger flex-shrink-0" aria-hidden="true" />
              <a href={phoneDigits ? `tel:+${phoneDigits}` : '#'} className="text-reset text-decoration-none">
                {phone}
              </a>
            </li>
          )
        }
        if ((field === 'email' || field === 'correo') && email) {
          return (
            <li key={field} className="d-flex align-items-center gap-2">
              <Mail size={16} className="text-danger flex-shrink-0" aria-hidden="true" />
              <a href={`mailto:${email}`} className="text-reset text-decoration-none">
                {email}
              </a>
            </li>
          )
        }
        if ((field === 'direccion' || field === 'dirección') && fullAddress) {
          return (
            <li key={field} className="d-flex align-items-start gap-2">
              <MapPin size={16} className="text-danger flex-shrink-0 mt-1" aria-hidden="true" />
              <span>{fullAddress}</span>
            </li>
          )
        }
        if (field === 'horario' && schedule.length > 0) {
          return (
            <li key={field} className="d-flex align-items-start gap-2">
              <Clock size={16} className="text-danger flex-shrink-0 mt-1" aria-hidden="true" />
              <span>{schedule.join(' · ')}</span>
            </li>
          )
        }
        return null
      })}
    </ul>
  )
}

const normalizeZone = (val = '') => {
  const v = String(val || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim()
  if (!v) return ''
  if (v === 'santiago' || v.includes('metropolitana') || v === 'rm') return 'santiago'
  if (v === 'sur' || v.includes('sur') || v.includes('los-lagos') || v.includes('los lagos') || v.includes('region')) return 'sur'
  return v
}

const parseBool = (val) => {
  const v = String(val || '').trim().toLowerCase()
  return v === 'true' || v === '1' || v === 'si' || v === 'sí' || v === 'yes'
}

function ProyectosShortcode({ tipo = '', zona = '', comunas = [], cols = 3, limit = 0, includeIds = [], excludeIds = [], filtro = false, customClass = '' }) {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedComuna, setSelectedComuna] = useState('')
  const [selectedPrograma, setSelectedPrograma] = useState('')
  const [selectedEtapa, setSelectedEtapa] = useState('')

  useEffect(() => {
    let cancelled = false
    fetchProjectsCatalog().then(({ data, error }) => {
      if (cancelled) return
      if (!error && Array.isArray(data)) {
        setProjects(data)
      }
      setLoading(false)
    })
    return () => { cancelled = true }
  }, [])

  if (loading) {
    return (
      <div className="d-flex align-items-center justify-content-center py-3 my-2">
        <div className="spinner-border spinner-border-sm text-danger" role="status">
          <span className="visually-hidden">Cargando proyectos...</span>
        </div>
      </div>
    )
  }

  let baseList = tipo ? projects.filter((p) => hasProjectType(p, tipo)) : projects
  const targetZone = normalizeZone(zona)
  if (targetZone) {
    baseList = baseList.filter((p) => normalizeZone(p?.zona || p?.region) === targetZone)
  }
  if (comunas.length > 0) {
    baseList = baseList.filter((p) => comunas.some((c) => matchComuna(p?.comuna, c)))
  }
  if (includeIds.length > 0) {
    const byId = new Map(baseList.map((p) => [String(p.id), p]))
    baseList = includeIds.map((id) => byId.get(id)).filter(Boolean)
  } else {
    baseList = sortProjectsByCustomOrder(baseList)
  }
  if (excludeIds.length > 0) {
    const excluded = new Set(excludeIds)
    baseList = baseList.filter((p) => !excluded.has(String(p.id)))
  }

  if (baseList.length === 0) return null

  const comunaOptions = filtro
    ? [...new Set(baseList.map((p) => formatComuna((p?.comuna || '').trim())).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'))
    : []
  const programaOptions = filtro
    ? [...new Set(baseList.flatMap((p) => (p?.tipologias || []).map((t) => t?.programa).filter((pr) => pr && pr !== 'LOCAL')))].sort()
    : []
  const etapaOptions = filtro
    ? [...new Set(baseList.map((p) => (p?.etapa_label || p?.etapa || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'))
    : []

  let list = baseList
  if (filtro) {
    if (selectedComuna) {
      list = list.filter((p) => matchComuna(p?.comuna, selectedComuna))
    }
    if (selectedPrograma) {
      list = list.filter((p) => (p?.tipologias || []).some((t) => t?.programa === selectedPrograma))
    }
    if (selectedEtapa) {
      list = list.filter((p) => (p?.etapa_label || p?.etapa || '').trim() === selectedEtapa)
    }
  }
  if (limit > 0) {
    list = list.slice(0, limit)
  }

  const hasActiveFilters = Boolean(selectedComuna || selectedPrograma || selectedEtapa)
  const gridCols = COLS_CLASS[cols] || COLS_CLASS[3]

  return (
    <div className={joinCssClasses('my-3 text-start', customClass)}>
      {filtro && (comunaOptions.length > 1 || programaOptions.length > 1 || etapaOptions.length > 1) && (
        <div className="d-flex flex-wrap align-items-center gap-2 bg-light rounded-3 p-2 p-md-3 mb-3">
          {comunaOptions.length > 1 && (
            <select
              className="form-select form-select-sm w-auto"
              aria-label="Filtrar por comuna"
              value={selectedComuna}
              onChange={(e) => setSelectedComuna(e.target.value)}
            >
              <option value="">Todas las comunas</option>
              {comunaOptions.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          )}
          {programaOptions.length > 1 && (
            <select
              className="form-select form-select-sm w-auto"
              aria-label="Filtrar por tipología"
              value={selectedPrograma}
              onChange={(e) => setSelectedPrograma(e.target.value)}
            >
              <option value="">Todas las tipologías</option>
              {programaOptions.map((pr) => <option key={pr} value={pr}>{pr}</option>)}
            </select>
          )}
          {etapaOptions.length > 1 && (
            <select
              className="form-select form-select-sm w-auto"
              aria-label="Filtrar por etapa"
              value={selectedEtapa}
              onChange={(e) => setSelectedEtapa(e.target.value)}
            >
              <option value="">Todas las etapas</option>
              {etapaOptions.map((et) => <option key={et} value={et}>{et}</option>)}
            </select>
          )}
          {hasActiveFilters && (
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary ms-auto"
              onClick={() => {
                setSelectedComuna('')
                setSelectedPrograma('')
                setSelectedEtapa('')
              }}
            >
              Limpiar
            </button>
          )}
        </div>
      )}
      {list.length === 0 ? (
        <p className="text-secondary small text-center py-3 mb-0">No hay proyectos con los filtros seleccionados.</p>
      ) : (
        <div className={`row ${gridCols} g-3`}>
          {list.map((raw) => {
            const p = mapApiProject(raw)
            const imgSrc = p.image ? resolveApiUrl(p.image) : ''
            const isExternal = p.usarPaginaWeb && /^https?:\/\//i.test(p.paginaWeb)
            const cardInner = (
              <div className="card border-0 rounded-3 shadow-sm h-100 overflow-hidden bg-white text-dark">
                {imgSrc && (
                  <div className="ratio ratio-16x9 bg-light">
                    <img src={imgSrc} alt={p.name} className="w-100 h-100 object-fit-cover" loading="lazy" decoding="async" />
                  </div>
                )}
                <div className="card-body p-3 d-flex flex-column gap-1">
                  {p.entrega && (
                    <span className="badge text-bg-danger align-self-start text-uppercase" style={{ fontSize: '0.7rem' }}>
                      {p.entrega}
                    </span>
                  )}
                  <h3 className="h6 fw-bold mb-0">{p.name}</h3>
                  {p.comuna && <p className="small text-secondary mb-0">{formatComuna(p.comuna)}</p>}
                  {(p.tipologia || p.precioDesde) && (
                    <p className="small text-muted mb-0 mt-auto pt-1">
                      {[p.tipologia, p.precioDesde ? `Desde ${p.precioDesde}` : ''].filter(Boolean).join(' · ')}
                    </p>
                  )}
                </div>
              </div>
            )

            return (
              <div key={p.id} className="col">
                {isExternal ? (
                  <a href={p.paginaWeb} target="_blank" rel="noopener noreferrer" className="text-decoration-none d-block h-100">
                    {cardInner}
                  </a>
                ) : (
                  <Link to={`/proyectos/${p.slug}`} className="text-decoration-none d-block h-100">
                    {cardInner}
                  </Link>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

const SHORTCODE_RE = /(?:<p[^>]*>\s*)?\[(tabs)(\s+[^\]]*)?\](?:\s*<\/p>)?([\s\S]*?)(?:<p[^>]*>\s*)?\[\/tabs\](?:\s*<\/p>)?|(?:<p[^>]*>\s*)?\[(alerta)(\s+[^\]]*)?\]([\s\S]*?)\[\/alerta\](?:\s*<\/p>)?|(?:<p[^>]*>\s*)?\[(ejecutivos_invest|ejecutivos|btns[-_]cta|btn|whatsapp|contacto|proyectos|video|mapa)(\s+[^\]]*)?\](?:\s*<\/p>)?/gi
const TAB_ITEM_RE = /(?:<p[^>]*>\s*)?\[tab(\s+[^\]]*)?\](?:\s*<\/p>)?([\s\S]*?)(?:<p[^>]*>\s*)?\[\/tab\](?:\s*<\/p>)?/gi
const CTA_SHORTCODE_RE = /\[btns[-_]cta(?:\s+[^\]]*)?\]/i

const TAB_STYLE_CLASS = {
  tabs: 'nav-tabs',
  pills: 'nav-pills',
  underline: 'nav-underline',
}

const NAV_ALIGN_CLASS = {
  left: 'justify-content-start',
  center: 'justify-content-center',
  right: 'justify-content-end',
  fill: 'nav-fill',
  justified: 'nav-justified',
}

const ALIGN_CLASS = {
  left: 'd-flex justify-content-start text-start',
  center: 'd-flex justify-content-center text-center',
  right: 'd-flex justify-content-end text-end',
}

function TabsShortcode({ estilo = 'tabs', align = 'center', defaultIcon = '', innerHtml = '', customClass = '', contentClassName, ctaSlot }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const tabs = []
  TAB_ITEM_RE.lastIndex = 0
  let m
  while ((m = TAB_ITEM_RE.exec(innerHtml)) !== null) {
    const attrs = parseShortcodeAttrs(m[1] || '')
    tabs.push({
      titulo: attrs.titulo || `Tab ${tabs.length + 1}`,
      icono: attrs.icon || attrs.icono || defaultIcon || '',
      customClass: sanitizeCssClass(attrs.class),
      content: m[2] || '',
    })
  }

  if (tabs.length === 0) return null

  const navStyle = TAB_STYLE_CLASS[estilo] || TAB_STYLE_CLASS.tabs
  const navAlign = NAV_ALIGN_CLASS[align] || NAV_ALIGN_CLASS.center

  return (
    <div className={joinCssClasses('my-3', customClass)}>
      <ul className={joinCssClasses('nav', navStyle, navAlign, 'mb-3')} role="tablist">
        {tabs.map((tab, i) => (
          <li key={i} className="nav-item" role="presentation">
            <button
              className={joinCssClasses('nav-link d-inline-flex align-items-center gap-2', i === 0 ? 'active' : '')}
              id={`lb-tabs-${uid}-btn-${i}`}
              data-bs-toggle="tab"
              data-bs-target={`#lb-tabs-${uid}-pane-${i}`}
              type="button"
              role="tab"
              aria-controls={`lb-tabs-${uid}-pane-${i}`}
              aria-selected={i === 0 ? 'true' : 'false'}
            >
              {tab.icono && <ButtonIcon name={tab.icono} size={15} />}
              <span>{tab.titulo}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="tab-content">
        {tabs.map((tab, i) => (
          <div
            key={i}
            className={joinCssClasses('tab-pane fade', i === 0 ? 'show active' : '', tab.customClass)}
            id={`lb-tabs-${uid}-pane-${i}`}
            role="tabpanel"
            aria-labelledby={`lb-tabs-${uid}-btn-${i}`}
            tabIndex={0}
          >
            <CmsRichContent html={tab.content} className={contentClassName} ctaSlot={ctaSlot} />
          </div>
        ))}
      </div>
    </div>
  )
}

export function hasCtaShortcode(html) {
  return typeof html === 'string' && CTA_SHORTCODE_RE.test(html)
}

function parseShortcodeAttrs(raw = '') {
  const decoded = raw
    .replace(/&quot;|&#34;|&ldquo;|&rdquo;|&#8220;|&#8221;|[\u201C\u201D]/g, '"')
    .replace(/&#039;|&#39;|&apos;|&lsquo;|&rsquo;|&#8216;|&#8217;|[\u2018\u2019]/g, "'")
  const attrs = {}
  const re = /([a-z_-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s\]]+))/gi
  let m
  while ((m = re.exec(decoded)) !== null) {
    attrs[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? ''
  }
  return attrs
}

const HEADING_SPLIT_RE = /(<h[23](?:\s[^>]*)?>[\s\S]*?<\/h[23]>)/gi
const HEADING_MATCH_RE = /^<h([23])(\s[^>]*)?>([\s\S]*)<\/h\1>$/i

function renderHtmlChunk(rawHtml, keyPrefix, className, style) {
  if (!rawHtml || typeof rawHtml !== 'string') return null
  const segments = rawHtml.split(HEADING_SPLIT_RE).filter(Boolean)
  return segments.map((seg, i) => {
    const headingMatch = seg.match(HEADING_MATCH_RE)
    if (headingMatch) {
      const Tag = headingMatch[1] === '2' ? 'h2' : 'h3'
      const rawAttrs = headingMatch[2] || ''
      const inner = headingMatch[3] || ''
      if (!inner.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim()) return null
      const classMatch = rawAttrs.match(/class\s*=\s*["']([^"']*)["']/i)
      const alignMatch = rawAttrs.match(/text-align\s*:\s*(left|center|right|justify)/i)
      const headingClass = classMatch ? sanitizeCssClass(classMatch[1]) : undefined
      const headingStyle = alignMatch ? { textAlign: alignMatch[1].toLowerCase() } : undefined
      return (
        <Tag
          key={`${keyPrefix}-h-${i}`}
          className={headingClass || undefined}
          style={headingStyle}
          dangerouslySetInnerHTML={{ __html: inner }}
        />
      )
    }
    const hasRenderable = /<(?:hr|img|iframe|video|svg|table)\b/i.test(seg)
      || seg.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim() !== ''
    if (!hasRenderable) return null
    if (/^\s*<hr\s*\/?>\s*$/i.test(seg)) {
      return <hr key={`${keyPrefix}-hr-${i}`} />
    }
    return <div key={`${keyPrefix}-p-${i}`} className={className} style={style} dangerouslySetInnerHTML={{ __html: seg }} />
  })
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

    if (match[1]) {
      const attrs = parseShortcodeAttrs(match[2] || '')
      parts.push({
        type: 'tabs',
        estilo: String(attrs.estilo || 'tabs').trim().toLowerCase(),
        align: String(attrs.align || '').trim().toLowerCase(),
        defaultIcon: attrs.icon || attrs.icono || '',
        innerHtml: match[3] || '',
        customClass: sanitizeCssClass(attrs.class),
      })
    } else if (match[4]) {
      const attrs = parseShortcodeAttrs(match[5] || '')
      const tipo = String(attrs.tipo || 'secondary').trim().toLowerCase()
      parts.push({
        type: 'alerta',
        variant: ALERT_VARIANTS.has(tipo) ? tipo : 'secondary',
        innerHtml: match[6] || '',
        customClass: sanitizeCssClass(attrs.class),
      })
    } else {
      const tag = match[7].toLowerCase()
      const attrs = parseShortcodeAttrs(match[8] || '')
      const customClass = sanitizeCssClass(attrs.class)

      if (tag === 'btns-cta' || tag === 'btns_cta') {
        const align = String(attrs.align || '').trim().toLowerCase()
        parts.push({ type: 'cta', align: ALIGN_CLASS[align] ? align : '', customClass })
      } else if (tag === 'btn') {
        const estilo = String(attrs.estilo || 'danger').trim().toLowerCase()
        parts.push({
          type: 'btn',
          texto: attrs.texto || '',
          url: attrs.url || '#',
          icono: attrs.icon || attrs.icono || '',
          variant: BTN_VARIANTS.has(estilo) ? estilo : 'danger',
          target: attrs.target || '',
          customClass,
        })
      } else if (tag === 'whatsapp') {
        parts.push({
          type: 'whatsapp',
          texto: attrs.texto || 'WhatsApp',
          mensaje: attrs.mensaje || '',
          numero: attrs.numero || '',
          customClass,
        })
      } else if (tag === 'contacto') {
        parts.push({
          type: 'contacto',
          campos: parseIdList(attrs.campos),
          customClass,
        })
      } else if (tag === 'proyectos') {
        parts.push({
          type: 'proyectos',
          tipo: attrs.tipo || '',
          zona: attrs.zona || '',
          comunas: parseIdList(attrs.comuna),
          cols: Number.parseInt(attrs.cols || '3', 10) || 3,
          limit: Number.parseInt(attrs.limit || '0', 10) || 0,
          includeIds: parseIdList(attrs.si),
          excludeIds: parseIdList(attrs.no),
          filtro: parseBool(attrs.filtro ?? attrs.filtros),
          customClass,
        })
      } else if (tag === 'video') {
        parts.push({
          type: 'video',
          url: attrs.url || '',
          ratio: RATIO_CLASS[attrs.ratio] || RATIO_CLASS['16x9'],
          customClass,
        })
      } else if (tag === 'mapa') {
        parts.push({
          type: 'mapa',
          url: attrs.url || '',
          ratio: RATIO_CLASS[attrs.ratio] || RATIO_CLASS['16x9'],
          customClass,
        })
      } else {
        const includeIds = parseIdList(attrs.si)
        const excludeIds = parseIdList(attrs.no)
        const tipo = tag === 'ejecutivos_invest'
          ? 'invest'
          : (attrs.tipo !== undefined ? attrs.tipo : (includeIds.length > 0 ? '' : 'invest'))
        const cols = Number.parseInt(attrs.cols || '2', 10) || 2
        parts.push({ type: 'advisors', tipo, cols, includeIds, excludeIds, customClass })
      }
    }

    lastIndex = SHORTCODE_RE.lastIndex
  }

  if (parts.length === 0) {
    return <>{renderHtmlChunk(html, 'html-0', className, style)}</>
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
            return (
              <div key={`cta-${idx}`} className={part.customClass || undefined}>
                {ctaSlot(part.align)}
              </div>
            )
          }
          const alignClass = ALIGN_CLASS[part.align] || ''
          return (
            <div key={`cta-${idx}`} className={joinCssClasses('my-3', alignClass, part.customClass)}>
              {ctaSlot}
            </div>
          )
        }

        if (part.type === 'btn') {
          if (!part.texto || !isSafeHref(part.url)) return null
          const isExternal = /^https?:\/\//i.test(part.url) || part.target === '_blank'
          return (
            <div key={`btn-${idx}`} className="my-2">
              <a
                href={part.url}
                target={isExternal ? '_blank' : undefined}
                rel={isExternal ? 'noopener noreferrer' : undefined}
                className={joinCssClasses(
                  `btn btn-${part.variant} fw-semibold px-4 py-2 rounded-3 d-inline-flex align-items-center justify-content-center gap-2`,
                  part.customClass
                )}
              >
                <ButtonIcon name={part.icono} />
                <span>{part.texto}</span>
              </a>
            </div>
          )
        }

        if (part.type === 'whatsapp') {
          return (
            <WhatsappShortcode
              key={`wa-${idx}`}
              texto={part.texto}
              mensaje={part.mensaje}
              numero={part.numero}
              customClass={part.customClass}
            />
          )
        }

        if (part.type === 'contacto') {
          return <ContactoShortcode key={`ct-${idx}`} campos={part.campos} customClass={part.customClass} />
        }

        if (part.type === 'tabs') {
          return (
            <TabsShortcode
              key={`tabs-${idx}`}
              estilo={part.estilo}
              align={part.align}
              defaultIcon={part.defaultIcon}
              innerHtml={part.innerHtml}
              customClass={part.customClass}
              contentClassName={className}
              ctaSlot={ctaSlot}
            />
          )
        }

        if (part.type === 'proyectos') {
          return (
            <ProyectosShortcode
              key={`pr-${idx}`}
              tipo={part.tipo}
              zona={part.zona}
              comunas={part.comunas}
              cols={part.cols}
              limit={part.limit}
              includeIds={part.includeIds}
              excludeIds={part.excludeIds}
              filtro={part.filtro}
              customClass={part.customClass}
            />
          )
        }

        if (part.type === 'video') {
          const media = toVideoEmbed(part.url)
          if (!media) return null
          return (
            <div key={`vid-${idx}`} className={joinCssClasses(`ratio ${part.ratio} rounded-4 overflow-hidden my-3 bg-dark`, part.customClass)}>
              {media.type === 'iframe' ? (
                <iframe
                  src={media.src}
                  title="Video"
                  className="border-0"
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video src={media.src} controls playsInline preload="metadata" className="w-100 h-100 object-fit-cover" />
              )}
            </div>
          )
        }

        if (part.type === 'mapa') {
          const src = toMapEmbedUrl(part.url)
          if (!src) return null
          return (
            <div key={`map-${idx}`} className={joinCssClasses(`ratio ${part.ratio} rounded-4 overflow-hidden my-3 bg-light`, part.customClass)}>
              <iframe
                src={src}
                title="Mapa"
                className="border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          )
        }

        if (part.type === 'alerta') {
          return (
            <div
              key={`al-${idx}`}
              role="alert"
              className={joinCssClasses(`alert alert-${part.variant} rounded-3 my-3`, part.customClass)}
              dangerouslySetInnerHTML={{ __html: part.innerHtml }}
            />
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
              customClass={part.customClass}
            />
          )
        }

        return renderHtmlChunk(part.value, `html-${idx}`, className, style)
      })}
    </>
  )
}
