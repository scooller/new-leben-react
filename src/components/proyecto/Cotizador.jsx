import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Fancybox } from '@fancyapps/ui'
import { Layers, Expand, Home, Sun, Compass, Maximize, ChevronLeft, ChevronRight, RotateCcw, ZoomIn, Building2, AlertCircle } from 'lucide-react'
import ScrollAnim from '../ScrollAnim.jsx'
import SplitTitle from '../SplitTitle.jsx'
import BsModal from '../common/BsModal.jsx'
// Carga diferida: WindowPanViewer para recorrer la vista con efecto ventana
const WindowPanViewer = lazy(() => import('./WindowPanViewer.jsx'))
import { apiFetch, registerCacheCleaner } from '../../lib/apiFetch.js'
import { useClickOutside } from '../../hooks/useClickOutside.js'
import { buildCotizaUrlWithUtms } from '../../lib/utmSession.js'
import { resolveUrl } from '../../lib/resolveUrl.js'
import { ORIENTACION_LABELS, sortProjectsByCustomOrder, matchTipologia, matchPrecio, matchComuna, formatComuna, toArray, formatMeters, formatPriceUF, formatPrograma } from '../../lib/projectUtils.js'
import { ExternalLinkIcon } from '../icons/external-link.jsx'
import { WhatsAppIcon } from '../icons/whatsapp.jsx'
import { MailIcon } from '../icons/mail.jsx'
import { hover } from '../icons/animated-icon.jsx'
import { DownloadIcon } from '../icons/download.jsx'
import { TelescopeIcon } from '../icons/telescope.jsx'
import { MapPinHouseIcon } from '../icons/map-pin-house.jsx'

/** Reusable share button with animated icon + hover */
function ShareButton({ icon: Icon, label, href, onClick }) {
  const ref = useRef(null)
  return (
    <a
      href={href}
      target={href ? '_blank' : undefined}
      rel={href ? 'noopener noreferrer' : undefined}
      onClick={onClick}
      className="d-flex flex-column align-items-center gap-2 text-decoration-none text-dark p-3 rounded-3 lb-share-btn"
      {...hover(ref)}
    >
      <Icon ref={ref} size={32} />
      <span className="small fw-semibold">{label}</span>
    </a>
  )
}

/** Reusable action button with animated icon + hover */
function ActionButton({
  icon: Icon,
  variant = 'btn-outline-dark',
  className = '',
  onClick,
  iconRef,
  href,
  download,
  target,
  rel,
  disabled,
  children,
}) {
  const innerRef = useRef(null)
  const ref = iconRef || innerRef

  if (href && !disabled) {
    return (
      <a
        href={href}
        download={download}
        target={target}
        rel={target === '_blank' ? (rel || 'noopener noreferrer') : rel}
        aria-label={typeof children === 'string' ? children : undefined}
        onClick={onClick}
        className={`btn ${variant} d-flex align-items-center justify-content-center gap-2 ${className}`}
        {...hover(ref)}
      >
        <Icon ref={ref} size={24} />
        {children}
      </a>
    )
  }

  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={typeof children === 'string' ? children : undefined}
      onClick={onClick}
      className={`btn ${variant} d-flex align-items-center justify-content-center gap-2 ${className}`}
      {...hover(ref)}
    >
      <Icon ref={ref} size={24} />
      {children}
    </button>
  )
}

const DETAIL_ICONS = { layers: Layers, expand: Expand, home: Home, sun: Sun, compass: Compass, maximize: Maximize }

const PLACEHOLDER_FLOORPLAN = '/images/placeholder-floorplan.svg'

const DEFAULT_COTIZADOR_DATA = Object.freeze({
  title: 'Cotiza Aquí',
  subtitle: '',
  filters: { row1: [], row2: [] },
  mapCaption: '',
  mapImage: null,
  floorPlan: { thumbnails: [] },
  details: [],
  pricing: { label: 'Precio', price: null, shareLabel: 'Compartir' },
  ctaText: 'Cotizar',
})

const DEFAULT_EMPTY_DETAILS = [
  { icon: 'layers', label: 'Planta', value: '-' },
  { icon: 'expand', label: 'Superficie útil', value: '- m²' },
  { icon: 'home', label: 'Dormitorios y Baños', value: '-' },
  { icon: 'compass', label: 'Orientación', value: '-' },
  { icon: 'sun', label: 'Terraza', value: '- m²' },
  { icon: 'maximize', label: 'Superficie total', value: '- m²' },
]


/** Build details + pricing from a single planta object */
function plantaToDetails(p) {
  // Prioridad: interior_image_url; cover_image_url SOLO si no existe interior
  const floorPlanImage = p.interior_image_url || p.cover_image_url || p.imageUrl || null
  return {
    details: [
      { icon: 'layers', label: 'Planta', value: p.name || '—' },
      { icon: 'expand', label: 'Superficie útil', value: formatMeters(p.superficie_util) },
      { icon: 'home', label: 'Dormitorios y Baños', value: formatPrograma(p.programa) },
      { icon: 'compass', label: 'Orientación', value: ORIENTACION_LABELS[p.orientacion] || p.orientacion || '—' },
      ...(p.superficie_terraza ? [{ icon: 'sun', label: 'Terraza', value: formatMeters(p.superficie_terraza) }] : []),
      ...(p.superficie_total_principal ? [{ icon: 'maximize', label: 'Superficie total', value: formatMeters(p.superficie_total_principal) }] : []),
    ],
    pricing: {
      label: 'Precio',
      price: formatPriceUF(p.precio_final) || formatPriceUF(p.precio_lista),
    },
    floorPlanImage,
  }
}

// Etapa priority — actively selling projects first, postventa last
const ETAPA_RANK = {
  terminaciones: 1,
  obra_gruesa: 2,
  inicio_obra: 3,
  recepcion_municipal_y_copropiedad: 4,
  postventa: 5,
}
const etapaRank = (etapa) => ETAPA_RANK[(etapa || '').trim().toLowerCase()] ?? 3

const EMPTY_FILTERS_UNIVERSAL = Object.freeze({ comuna: '', proyecto: '', tipologia: '', orientacion: '', precio: '' })
const EMPTY_FILTERS_PROJECT = Object.freeze({ tipologia: '', producto: '', piso: '', planta: '' })

// Ensure thumbnail and media URLs from API are full absolute URLs
function toAbsoluteUrl(url, fallbackHostUrl) {
  if (!url) return resolveUrl(fallbackHostUrl)
  const resolved = resolveUrl(url)
  if (/^(?:https?:)?\/\//i.test(resolved) || /^data:/i.test(resolved)) {
    return resolved
  }
  if (fallbackHostUrl && /^(?:https?:)?\/\//i.test(fallbackHostUrl)) {
    try {
      const origin = new URL(resolveUrl(fallbackHostUrl)).origin
      return `${origin}/${resolved.replace(/^\/+/, '')}`
    } catch {
      // ignore
    }
  }
  return resolved
}

const ALL_PLANTAS_URL = '/api/v1/plantas?disponible=1'

// Normalize string for reliable comparison across API objects
const norm = (s) => String(Array.isArray(s) ? (s[0] || '') : (s || '')).trim().toLowerCase()

function toCleanSlug(val) {
  return String(val || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/^edificio[\s-]+/i, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

// Module-level cache for plantas, project galleries and brochures
const plantasCache = new Map()
const plantasInflight = new Map()
const slugPrefetchPromises = new Map()
const projectGalleryCache = new Map()
const projectBrochureCache = new Map()
const projectCotizaUrlCache = new Map()

registerCacheCleaner(() => {
  plantasCache.clear()
  projectGalleryCache.clear()
  projectBrochureCache.clear()
  projectCotizaUrlCache.clear()
})

/** Paginate through all available plantas from a base URL with safe error handling */
async function fetchPages(baseUrl) {
  if (plantasCache.has(baseUrl)) {
    return { data: plantasCache.get(baseUrl), error: null }
  }
  if (plantasInflight.has(baseUrl)) {
    return plantasInflight.get(baseUrl)
  }
  // If fetching by proyecto_id while a slug prefetch is in flight, wait for it first to avoid duplicate request
  if (baseUrl.includes('proyecto_id=') && slugPrefetchPromises.size > 0) {
    await Promise.allSettled([...slugPrefetchPromises.values()])
    if (plantasCache.has(baseUrl)) {
      return { data: plantasCache.get(baseUrl), error: null }
    }
  }

  const promise = (async () => {
    const firstRes = await apiFetch(`${baseUrl}&perPage=100&page=1`)
    if (firstRes.error || !Array.isArray(firstRes.data)) {
      return { data: [], error: firstRes.error || 'Error al cargar plantas' }
    }
    if (firstRes.data.length === 0) {
      plantasCache.set(baseUrl, [])
      return { data: [], error: null }
    }

    const all = [...firstRes.data]
    const lastPage = firstRes.meta?.last_page || (firstRes.data.length < 100 ? 1 : null)
    let pageError = null

    if (lastPage && lastPage > 1) {
      for (let start = 2; start <= lastPage; start += 3) {
        const end = Math.min(lastPage, start + 2)
        const pagePromises = []
        for (let p = start; p <= end; p++) {
          pagePromises.push(apiFetch(`${baseUrl}&perPage=100&page=${p}`))
        }
        const results = await Promise.all(pagePromises)
        for (const r of results) {
          if (r.error || !Array.isArray(r.data)) {
            pageError = r.error || 'Error parcial al cargar plantas'
          } else {
            all.push(...r.data)
          }
        }
      }
    } else if (!lastPage) {
      let page = 2
      while (true) {
        const { data, error } = await apiFetch(`${baseUrl}&perPage=100&page=${page}`)
        if (error || !Array.isArray(data)) {
          pageError = error || 'Error parcial al cargar plantas'
          break
        }
        if (data.length === 0) break
        all.push(...data)
        if (data.length < 100) break
        page++
      }
    }

    const available = all.filter((p) => p.is_available)
    if (!pageError) {
      plantasCache.set(baseUrl, available)
      if (baseUrl.includes('project_slug=') && available[0]?.proyecto?.id) {
        plantasCache.set(`/api/v1/plantas?proyecto_id=${available[0].proyecto.id}&disponible=1`, available)
      }
    }
    return { data: available, error: pageError }
  })().finally(() => {
    plantasInflight.delete(baseUrl)
  })

  plantasInflight.set(baseUrl, promise)
  return promise
}

export function prefetchPlantasBySlug(slug) {
  const clean = toCleanSlug(slug)
  if (!clean) return null
  if (slugPrefetchPromises.has(clean)) return slugPrefetchPromises.get(clean)
  const url = `/api/v1/plantas?project_slug=${encodeURIComponent(`${clean},edificio-${clean}`)}&disponible=1`
  const p = fetchPages(url).finally(() => {
    slugPrefetchPromises.delete(clean)
  })
  slugPrefetchPromises.set(clean, p)
  return p
}

function resolveTargetUrl({ universal, apiId, filters, projects, selectionProject, hasSelectionFilters, urlParams }) {
  if (!universal) {
    return apiId ? `/api/v1/plantas?proyecto_id=${apiId}&disponible=1` : null
  }
  const hasComuna = Array.isArray(filters.comuna) ? filters.comuna.length > 0 : Boolean(filters.comuna)
  const hasTipologia = Array.isArray(filters.tipologia) ? filters.tipologia.length > 0 : Boolean(filters.tipologia)
  const universalHasFilter = !!(hasComuna || filters.proyecto || hasTipologia || filters.orientacion || filters.precio || hasSelectionFilters || urlParams.plantaId || urlParams.slug)
  if (!universalHasFilter) return null
  if (plantasCache.has(ALL_PLANTAS_URL)) return ALL_PLANTAS_URL

  if (filters.proyecto) {
    const target = norm(filters.proyecto)
    const matched = (projects || []).find((p) => norm(p.name) === target)
      || (selectionProject && norm(selectionProject.name) === target ? selectionProject : null)
    if (matched?.id) {
      return `/api/v1/plantas?proyecto_id=${matched.id}&disponible=1`
    }
    const clean = toCleanSlug(matched?.slug || filters.proyecto)
    return clean ? `/api/v1/plantas?project_slug=${encodeURIComponent(`${clean},edificio-${clean}`)}&disponible=1` : ALL_PLANTAS_URL
  }

  if (urlParams.slug && !hasComuna && !hasTipologia && !filters.orientacion && !filters.precio) {
    const clean = toCleanSlug(urlParams.slug)
    return clean ? `/api/v1/plantas?project_slug=${encodeURIComponent(`${clean},edificio-${clean}`)}&disponible=1` : ALL_PLANTAS_URL
  }

  if (hasComuna) {
    if (Array.isArray(projects) && projects.length > 0) {
      const ids = projects.filter((p) => matchComuna(p.comuna, filters.comuna)).map((p) => p.id).filter(Boolean)
      return ids.length > 0 ? `/api/v1/plantas?proyecto_id=${ids.join(',')}&disponible=1` : '__EMPTY__'
    }
    const slugs = toArray(filters.comuna).map(toCleanSlug).filter(Boolean)
    return slugs.length > 0 ? `/api/v1/plantas?comuna_slug=${encodeURIComponent(slugs.join(','))}&disponible=1` : ALL_PLANTAS_URL
  }

  return ALL_PLANTAS_URL
}

/** Dropdown filter component */
function FilterDropdown({ label, placeholder, options = [], selected, isMulti = false, onSelect }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useClickOutside(ref, () => setOpen(false))

  const defaultText = placeholder || label
  const selectedList = toArray(selected)
  const selectedText = isMulti
    ? (selectedList.length === 0
      ? ''
      : selectedList.length === 1
        ? selectedList[0]
        : selectedList.length === 2 && selectedList.join(', ').length <= 22
          ? selectedList.join(', ')
          : `${selectedList.length} seleccionad${label === 'Comuna' || label === 'Tipología' ? 'as' : 'os'}`)
    : (selected || '')

  const isChecked = (opt) => selectedList.some((s) => s.toLowerCase().trim() === opt.toLowerCase().trim())

  return (
    <div className="lb-proj-det-filter-group" ref={ref}>
      {label && <label className="lb-proj-det-filter-label">{label}</label>}
      <div className="dropdown lb-proj-det-filter-dropdown">
        <button
          type="button"
          className="btn btn-outline-dark btn-sm dropdown-toggle lb-proj-det-filter-btn"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
        >
          {selectedText || defaultText}
        </button>

        {open && isMulti && (
          <div
            className="dropdown-menu show lb-proj-det-filter-menu p-2 shadow-sm"
            style={{ maxHeight: '280px', overflowY: 'auto', minWidth: '190px', maxWidth: 'calc(100vw - 2rem)', zIndex: 1050 }}
          >
            {selectedList.length > 0 && (
              <div className="d-flex justify-content-between align-items-center pb-2 mb-2 border-bottom px-2">
                <span className="small text-muted">{`${selectedList.length} elegid${label === 'Comuna' || label === 'Tipología' ? 'as' : 'os'}`}</span>
                <button
                  type="button"
                  className="btn btn-link btn-sm text-danger text-decoration-none p-0 small"
                  onClick={(e) => {
                    e.stopPropagation()
                    onSelect([])
                  }}
                >
                  Limpiar
                </button>
              </div>
            )}
            {options.map((opt) => {
              const checked = isChecked(opt)
              return (
                <label
                  key={opt}
                  className={`d-flex align-items-center gap-2 px-2 py-1 rounded cursor-pointer ${checked ? 'bg-light text-danger fw-semibold' : 'text-dark'}`}
                  style={{ cursor: 'pointer', fontSize: '0.875rem' }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <input
                    type="checkbox"
                    className="form-check-input mt-0"
                    checked={checked}
                    onChange={() => {
                      const next = checked
                        ? selectedList.filter((s) => s.toLowerCase().trim() !== opt.toLowerCase().trim())
                        : [...selectedList, opt]
                      onSelect(next)
                    }}
                  />
                  <span>{opt}</span>
                </label>
              )
            })}
          </div>
        )}

        {open && !isMulti && (
          <ul className="dropdown-menu show lb-proj-det-filter-menu">
            <li>
              <button className="dropdown-item" onClick={() => { onSelect(''); setOpen(false) }}>
                {defaultText}
              </button>
            </li>
            {options.map((opt) => (
              <li key={opt}>
                <button
                  className={`dropdown-item ${selected === opt ? 'active' : ''}`}
                  onClick={() => { onSelect(opt); setOpen(false) }}
                >
                  {opt}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

/** Derive universal filters from a selection ({ planta?, project?, filters? }) */
function filtersFromSelection(selection) {
  if (!selection) return null
  if (selection.filters) return selection.filters
  if (selection.planta) {
    const p = selection.planta
    return {
      comuna: p.proyecto?.comuna || '',
      proyecto: p.proyecto?.name || '',
      tipologia: p.programa || '',
      orientacion: ORIENTACION_LABELS[p.orientacion] || p.orientacion || '',
      precio: '',
    }
  }
  if (selection.project) {
    return { comuna: selection.project.comuna || '', proyecto: selection.project.name || '', tipologia: '', orientacion: '', precio: '' }
  }
  return null
}

export default function Cotizador({
  data = DEFAULT_COTIZADOR_DATA,
  plantasRelacionadas,
  apiId,
  selection,
  universal,
  projects,
  onProjectChange,
  onPlantaChange,
  onReset,
  onModifySearch,
  onFilterChange,
  className = '',
  brochureUrl: propBrochureUrl,
}) {
  const [activeData, setActiveData] = useState(() => data || DEFAULT_COTIZADOR_DATA)
  const [selected, setSelected] = useState(0)
  const [imgIndex, setImgIndex] = useState(0)
  const [projectGallery, setProjectGallery] = useState([])
  const [projectBrochure, setProjectBrochure] = useState(null)
  const [projectCotizaUrl, setProjectCotizaUrl] = useState(null)
  const ref = useRef(null)
  const shareIconRef = useRef(null)
  const countIconRef = useRef(null)
  const [showShare, setShowShare] = useState(false)
  const [showVistas, setShowVistas] = useState(false)
  const [copied, setCopied] = useState(false)

  // Resolve planta ID + project slug from URL — read once on mount
  const [urlParams] = useState(() => {
    const m = window.location.pathname.match(/\/cotizador\/proyecto\/([^/]+)(?:\/planta\/(\d+))?/)
    return { slug: m?.[1] || null, plantaId: m?.[2] ? parseInt(m[2], 10) : null }
  })
  const urlPlantaId = urlParams.plantaId

  const updateUrl = (plantaId, projectSlug) => {
    if (!window.location.pathname.startsWith('/cotizador')) return
    const slug = projectSlug || urlParams.slug
    if (!slug) return
    const path = plantaId
      ? `/cotizador/proyecto/${slug}/planta/${plantaId}`
      : `/cotizador/proyecto/${slug}`
    window.history.replaceState(null, '', `${path}${window.location.search}${window.location.hash}`)
  }

  const copyLink = () => {
    navigator.clipboard?.writeText(shareUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const EMPTY_FILTERS = universal ? EMPTY_FILTERS_UNIVERSAL : EMPTY_FILTERS_PROJECT

  // API plantas
  const [filters, setFilters] = useState(() => filtersFromSelection(selection) || EMPTY_FILTERS)
  const [initialCache] = useState(() => {
    const initUrl = resolveTargetUrl({
      universal,
      apiId,
      filters,
      projects,
      selectionProject: selection?.project,
      hasSelectionFilters: Boolean(selection?.filters),
      urlParams,
    })
    return (initUrl && initUrl !== '__EMPTY__' && plantasCache.has(initUrl))
      ? { url: initUrl, data: plantasCache.get(initUrl) }
      : null
  })
  const [plantas, setPlantas] = useState(() => initialCache?.data || [])
  const [loadedUrl, setLoadedUrl] = useState(() => initialCache?.url || null)
  const [loading, setLoading] = useState(false)
  const [fetchError, setFetchError] = useState(null)
  const [retryTick, setRetryTick] = useState(0)
  const [filtering, setFiltering] = useState(false)
  const [switching, setSwitching] = useState(false)

  // Clear filtering flag after filters settle
  useEffect(() => {
    if (!filtering) return
    const t = setTimeout(() => setFiltering(false), 300)
    return () => clearTimeout(t)
  }, [filtering, filters])

  const selectFilter = (updater) => {
    setFiltering(true)
    const next = typeof updater === 'function' ? updater(filters) : updater
    setFilters(next)
    if (universal && onFilterChange) {
      onFilterChange(next)
    }
  }

  // Lookup project etapa by name for smart ordering
  const projectEtapaByName = useMemo(() => {
    const map = {}
      ; (projects || []).forEach((p) => { map[(p.name || '').trim().toLowerCase()] = p.etapa })
    return map
  }, [projects])

  // Enrich + sort: actively-selling projects first (drives default display)
  const enrichedPlantas = useMemo(() =>
    plantas
      .map((p) => ({
        ...p,
        proyecto_id: p.proyecto_id || p.proyecto?.id,
        _comuna: (p.proyecto?.comuna || '').trim(),
        _comunaNorm: norm(p.proyecto?.comuna),
      }))
      .sort((a, b) =>
        etapaRank(projectEtapaByName[(a.proyecto?.name || '').trim().toLowerCase()])
        - etapaRank(projectEtapaByName[(b.proyecto?.name || '').trim().toLowerCase()])
      ),
    [plantas, projectEtapaByName])

  // Sync when parent swaps data (e.g. project detail page navigation)
  useEffect(() => {
    setActiveData(data || DEFAULT_COTIZADOR_DATA)
    setSelected(0)
  }, [data])

  const matchedSelectedProject = useMemo(() => {
    if (!filters.proyecto) return null
    const target = norm(filters.proyecto)
    return (projects || []).find((p) => norm(p.name) === target)
      || (selection?.project && norm(selection.project.name) === target ? selection.project : null)
  }, [filters.proyecto, projects, selection?.project])

  const targetUrl = useMemo(() => resolveTargetUrl({
    universal,
    apiId,
    filters,
    projects,
    selectionProject: selection?.project,
    hasSelectionFilters: Boolean(selection?.filters),
    urlParams,
  }), [universal, apiId, filters, projects, selection?.project, selection?.filters, urlParams])

  // Fetch plantas from API — scoped by project or comuna when available
  useEffect(() => {
    if (!targetUrl) {
      setPlantas([])
      setLoadedUrl(null)
      setFetchError(null)
      setLoading(false)
      return
    }
    if (targetUrl === '__EMPTY__') {
      setPlantas([])
      setLoadedUrl('__EMPTY__')
      setFetchError(null)
      setLoading(false)
      return
    }

    // Instant cache hit — no spinner flash
    if (plantasCache.has(targetUrl)) {
      setPlantas(plantasCache.get(targetUrl))
      setLoadedUrl(targetUrl)
      setFetchError(null)
      setLoading(false)
      return
    }

    let cancelled = false
    setLoading(true)
    setFetchError(null)

    const load = async () => {
      if (targetUrl.startsWith('/api/v1/plantas?proyecto_id=') && !targetUrl.includes(',')) {
        const prefetchClean = toCleanSlug(matchedSelectedProject?.slug || matchedSelectedProject?.name || filters.proyecto)
        const inflightPrefetch = prefetchClean ? slugPrefetchPromises.get(prefetchClean) : null
        if (inflightPrefetch) {
          const pref = await inflightPrefetch
          if (cancelled) return
          if (!pref.error && pref.data.length > 0) {
            plantasCache.set(targetUrl, pref.data)
            setPlantas(pref.data)
            setLoadedUrl(targetUrl)
            setFetchError(null)
            return
          }
        }
      }

      const { data: all, error } = await fetchPages(targetUrl)
      if (cancelled) return
      setPlantas(all)
      setFetchError(error && all.length === 0 ? error : null)
      setLoadedUrl(targetUrl)
    }

    load().finally(() => {
      if (!cancelled) setLoading(false)
    })

    return () => { cancelled = true }
  }, [targetUrl, matchedSelectedProject, filters.proyecto, retryTick])

  // Unique filter options from enriched plantas — cascading in universal mode
  const filterOptions = useMemo(() => {
    if (universal) {
      // Step 1: all comunas from projects (formatted in Title Case)
      const comuna = [...new Set((projects || []).map((p) => formatComuna((p.comuna || '').trim())).filter(Boolean))].sort()

      const hasComunaFilter = Array.isArray(filters.comuna) ? filters.comuna.length > 0 : Boolean(filters.comuna)
      const afterComunaProjects = hasComunaFilter
        ? (projects || []).filter((p) => matchComuna(p.comuna, filters.comuna))
        : (projects || [])
      const proyecto = [...new Set(sortProjectsByCustomOrder(afterComunaProjects).map((p) => p.name).filter(Boolean))]

      // Step 3: tipologías + orientaciones filtered by selected proyecto (from plantas)
      const afterProyecto = filters.proyecto
        ? enrichedPlantas.filter((p) => norm(p.proyecto?.name) === norm(filters.proyecto))
        : (hasComunaFilter
          ? enrichedPlantas.filter((p) => matchComuna(p.proyecto?.comuna, filters.comuna))
          : enrichedPlantas)
      const progs = afterProyecto.flatMap((p) => [p.programa, p.programa_detalle]).filter(Boolean).map((s) => s.toUpperCase())
      const tipologia = []
      if (progs.some((p) => p.includes('STUDIO') || p.includes('ESTUDIO'))) tipologia.push('Studio')
      if (progs.some((p) => /^1\s*D/i.test(p))) tipologia.push('1 Dorm')
      if (progs.some((p) => /^2\s*D/i.test(p))) tipologia.push('2 Dorm')
      if (progs.some((p) => /^3\s*D/i.test(p))) tipologia.push('3 Dorm')
      if (progs.some((p) => /^[4-9]\s*D/i.test(p))) tipologia.push('4+ Dorm')
      if (tipologia.length === 0) {
        tipologia.push(...[...new Set(afterProyecto.map((p) => p.programa).filter(Boolean))].sort())
      }
      const orientacion = [...new Set(
        afterProyecto.map((p) => p.orientacion).filter(Boolean)
          .map((code) => ORIENTACION_LABELS[code] || code)
      )].sort()

      return { comuna, proyecto, tipologia, orientacion }
    }
    return {
      tipologia: [...new Set(plantas.map((p) => p.programa).filter(Boolean))].sort(),
      producto: [...new Set(plantas.map((p) => p.tipo_producto).filter(Boolean))].sort(),
      piso: [...new Set(plantas.map((p) => p.piso).filter(Boolean))].sort((a, b) => a - b),
      planta: [...new Set(plantas.map((p) => p.name?.charAt(0)).filter(Boolean))].sort(),
    }
  }, [enrichedPlantas, plantas, projects, universal, filters.comuna, filters.proyecto])

  // Auto-validate cascading filters: if current tipologia or orientacion is not in available options, clear them
  useEffect(() => {
    if (!universal) return
    if (filters.tipologia && filterOptions.tipologia.length > 0) {
      const activeTips = Array.isArray(filters.tipologia) ? filters.tipologia : [filters.tipologia]
      const valid = activeTips.filter((t) => filterOptions.tipologia.includes(t))
      if (valid.length === 0 && activeTips.length > 0) {
        setFilters((prev) => ({
          ...prev,
          tipologia: Array.isArray(prev.tipologia) ? [] : '',
        }))
      }
    }
    if (filters.orientacion && filterOptions.orientacion.length > 0 && !filterOptions.orientacion.includes(filters.orientacion)) {
      setFilters((prev) => ({ ...prev, orientacion: '' }))
    }
  }, [universal, filterOptions.tipologia, filterOptions.orientacion, filters.tipologia, filters.orientacion])

  // Filtered plantas — cheapest first so the most affordable option shows by default
  const filteredPlantas = useMemo(() => {
    if (universal) {
      return enrichedPlantas
        .filter((p) =>
          (!filters.comuna || matchComuna(p.proyecto?.comuna, filters.comuna)) &&
          (!filters.proyecto || norm(p.proyecto?.name) === norm(filters.proyecto)) &&
          (!filters.tipologia || matchTipologia(p.programa, filters.tipologia)) &&
          (!filters.orientacion || (ORIENTACION_LABELS[p.orientacion] || p.orientacion) === filters.orientacion) &&
          (!filters.precio || matchPrecio(p.precio_lista, filters.precio))
        )
        .sort((a, b) => (parseFloat(a.precio_lista) || Infinity) - (parseFloat(b.precio_lista) || Infinity))
    }
    return plantas
      .filter((p) =>
        (!filters.tipologia || matchTipologia(p.programa, filters.tipologia)) &&
        (!filters.producto || p.tipo_producto === filters.producto) &&
        (!filters.piso || String(p.piso) === String(filters.piso)) &&
        (!filters.planta || p.name?.charAt(0) === filters.planta)
      )
      .sort((a, b) => (parseFloat(a.precio_lista) || Infinity) - (parseFloat(b.precio_lista) || Infinity))
  }, [enrichedPlantas, plantas, filters, universal])

  // Active planta object — derived from selected index
  const activePlanta = filteredPlantas[Math.min(selected, filteredPlantas.length - 1)]

  // Whether any filter is currently applied
  const hasFilters = universal
    ? !!((Array.isArray(filters.comuna) ? filters.comuna.length : filters.comuna) || filters.proyecto || (Array.isArray(filters.tipologia) ? filters.tipologia.length : filters.tipologia) || filters.orientacion || filters.precio)
    : !!(filters.tipologia || filters.producto || filters.piso || filters.planta)

  // Universal mode: notify parent when the active project changes
  // Derive from the first filtered planta so it works even without selecting a specific project.
  // When no filters are active (empty state), return null so the parent hides related/alternatives.
  const activeProject = useMemo(() => {
    if (!universal || !projects || !hasFilters) return null
    // Use the first filtered planta's proyecto name to find the project
    const planta = filteredPlantas[0]
    const name = filters.proyecto || planta?.proyecto?.name
    if (!name) return null
    const target = name.trim().toLowerCase()
    return projects.find((p) => (p.name || '').trim().toLowerCase() === target)
      || projects.find((p) => (p.name || '').trim().toLowerCase().includes(target))
      || null
  }, [universal, hasFilters, filters.proyecto, filteredPlantas, projects])

  // Share URL with active planta ID so recipients land on the right departamento
  const shareUrl = (() => {
    const slug = activeProject?.slug || urlParams.slug
    if (!slug) return window.location.href
    const plantaId = activePlanta?.id
    const path = plantaId
      ? `/cotizador/proyecto/${slug}/planta/${plantaId}`
      : `/cotizador/proyecto/${slug}`
    return `${window.location.origin}${path}`
  })()

  useEffect(() => {
    if (universal && onProjectChange) {
      onProjectChange(activeProject)
    }
  }, [universal, activeProject, onProjectChange])

  useEffect(() => {
    if (onPlantaChange) {
      onPlantaChange(activePlanta || null)
    }
  }, [activePlanta, onPlantaChange])

  // Ensure activeData always has floorPlan
  const safeActiveData = useMemo(() => ({
    ...activeData,
    floorPlan: activeData.floorPlan || { thumbnails: [] },
  }), [activeData])

  // Universal mode: show placeholder until filters produce results
  // Respect urlPlantaId — if URL has a specific planta, never show empty state
  const showEmptyState = universal && !selection?.project && !urlPlantaId && !urlParams.slug && (!hasFilters || filteredPlantas.length === 0)

  // Skeleton/loading while fetching or searching — always show while a real API fetch is in flight
  const isPendingFetch = loading || Boolean(targetUrl && targetUrl !== '__EMPTY__' && loadedUrl !== targetUrl)
  const showSkeleton = isPendingFetch || (filtering && !(showEmptyState && !hasFilters))

  // Current project key (id or slug) to load project gallery and brochure
  const currentProjectKey = useMemo(() => {
    return activePlanta?.proyecto?.slug || activePlanta?.proyecto?.id || activeProject?.slug || activeProject?.id || selection?.project?.slug || selection?.project?.id || apiId || urlParams.slug || null
  }, [activePlanta, activeProject, selection?.project, apiId, urlParams.slug])

  // Fetch project gallery
  useEffect(() => {
    if (!currentProjectKey) {
      setProjectGallery([])
      return
    }

    if (projectGalleryCache.has(currentProjectKey)) {
      setProjectGallery(projectGalleryCache.get(currentProjectKey))
      return
    }

    const selProj = selection?.project
    const selMatches = selProj && (
      selProj.slug === currentProjectKey ||
      String(selProj.id) === String(currentProjectKey)
    )
    if (selMatches && (Array.isArray(selProj.gallery) && selProj.gallery.length > 0 || selProj._contentLoaded)) {
      const resolvedGallery = Array.isArray(selProj.gallery) ? selProj.gallery : []
      projectGalleryCache.set(currentProjectKey, resolvedGallery)
      setProjectGallery(resolvedGallery)
      return
    }

    let cancelled = false
    apiFetch(`/api/v1/proyectos/${currentProjectKey}/gallery`).then(({ data, error }) => {
      if (cancelled || error) return
      const list = Array.isArray(data?.gallery) ? data.gallery : (Array.isArray(data?.galleries) ? data.galleries : [])
      projectGalleryCache.set(currentProjectKey, list)
      setProjectGallery(list)
    }).catch(() => {})

    return () => { cancelled = true }
  }, [currentProjectKey, selection?.project])

  // Fetch or resolve brochure and cotiza_url
  useEffect(() => {
    if (!currentProjectKey) {
      setProjectBrochure(null)
      setProjectCotizaUrl(null)
      return
    }
    const knownCotiza = activeProject?.cotiza_url || selection?.project?.cotiza_url || null
    if (knownCotiza) {
      setProjectCotizaUrl(knownCotiza)
    } else if (projectCotizaUrlCache.has(currentProjectKey)) {
      setProjectCotizaUrl(projectCotizaUrlCache.get(currentProjectKey))
    } else {
      setProjectCotizaUrl(null)
    }

    const knownBrochure = propBrochureUrl
      || activeProject?.brochure_pdf_url
      || activeProject?.brochure_url
      || selection?.project?.brochure_pdf_url
      || selection?.project?.brochure_url
      || null
    const hasCachedCotiza = Boolean(knownCotiza || projectCotizaUrlCache.has(currentProjectKey))

    if (propBrochureUrl) {
      if (hasCachedCotiza) return
    } else if (knownBrochure) {
      setProjectBrochure(knownBrochure)
      if (hasCachedCotiza) return
    } else if (projectBrochureCache.has(currentProjectKey)) {
      setProjectBrochure(projectBrochureCache.get(currentProjectKey))
      if (hasCachedCotiza) return
    } else {
      setProjectBrochure(null)
    }

    if (selection?.project?._contentLoaded && (selection.project.slug === currentProjectKey || String(selection.project.id) === String(currentProjectKey))) {
      if (knownBrochure && !propBrochureUrl) setProjectBrochure(knownBrochure)
      if (knownCotiza) setProjectCotizaUrl(knownCotiza)
      return
    }

    let cancelled = false
    apiFetch(`/api/v1/proyectos/${currentProjectKey}/content`).then(({ data, error }) => {
      if (cancelled || error || !data) return
      const url = data.brochure_pdf_url || data.brochure_url || null
      if (url && !propBrochureUrl) {
        projectBrochureCache.set(currentProjectKey, url)
        setProjectBrochure(url)
      }
      const cotizaUrl = data.cotiza_url || null
      projectCotizaUrlCache.set(currentProjectKey, cotizaUrl)
      setProjectCotizaUrl(cotizaUrl)
    }).catch(() => {})

    return () => { cancelled = true }
  }, [currentProjectKey, propBrochureUrl, activeProject, selection?.project])

  // Active details: from filtered planta if available, else placeholder '-'
  const displayData = useMemo(() => {
    if ((universal && !plantas.length) || (!universal && (!apiId || !plantas.length))) {
      return {
        ...safeActiveData,
        details: safeActiveData.details?.length ? safeActiveData.details : DEFAULT_EMPTY_DETAILS,
        pricing: { label: 'Precio', price: null, shareLabel: 'Compartir' },
        floorPlan: {
          image: safeActiveData.floorPlan?.image || PLACEHOLDER_FLOORPLAN,
          thumbnails: safeActiveData.floorPlan?.thumbnails || [],
        },
      }
    }
    const planta = filteredPlantas[Math.min(selected, filteredPlantas.length - 1)]
    if (!planta) {
      return {
        ...safeActiveData,
        details: DEFAULT_EMPTY_DETAILS,
        pricing: { ...safeActiveData.pricing, price: null },
        floorPlan: {
          image: PLACEHOLDER_FLOORPLAN,
          thumbnails: [],
        },
      }
    }
    const enriched = plantaToDetails(planta)
    return {
      ...safeActiveData,
      details: enriched.details,
      pricing: { ...safeActiveData.pricing, ...enriched.pricing },
      floorPlan: { ...safeActiveData.floorPlan, image: enriched.floorPlanImage || PLACEHOLDER_FLOORPLAN },
    }
  }, [safeActiveData, apiId, plantas, filteredPlantas, selected, universal])

  // Real brochure from prop, displayData, activeProject or fetched from API
  const brochureUrl = propBrochureUrl || displayData.brochureUrl || projectBrochure || null
  const rawCotizaUrl = activePlanta?.proyecto?.cotiza_url
    || activeProject?.cotiza_url
    || selection?.project?.cotiza_url
    || projectCotizaUrl
    || displayData?.cotizaUrl
    || null
  const cotizaUrl = rawCotizaUrl ? buildCotizaUrlWithUtms(rawCotizaUrl) : null
  const brochureDownloadName = useMemo(() => {
    const projectName = activePlanta?.proyecto?.name || activeProject?.name || 'Proyecto'
    return `${projectName.replace(/[^a-zA-Z0-9_-]/g, '_')}_Brochure.pdf`
  }, [activePlanta, activeProject])

  // Compose unified gallery items: unit floor plan first, then interior render (if distinct), then project gallery
  const galleryItems = useMemo(() => {
    const items = []
    if (activePlanta) {
      // Prioridad: imagen interior; portada SOLO si no existe interior
      const rawPlan = activePlanta.interior_image_url || activePlanta.cover_image_url || activePlanta.imageUrl || null
      const planSrc = rawPlan ? resolveUrl(rawPlan) : null
      if (planSrc) {
        items.push({
          src: planSrc,
          thumb: planSrc,
          alt: `Planta ${activePlanta.name || ''}`.trim(),
          title: `Planta ${activePlanta.name || ''}`.trim(),
        })
      }
    }

    if (Array.isArray(projectGallery) && projectGallery.length > 0) {
      projectGallery.forEach((g) => {
        const rawSrc = g.url || g.image_url
        const src = rawSrc ? resolveUrl(rawSrc) : ''
        const rawThumb = g.thumbnail_url || rawSrc
        const thumb = toAbsoluteUrl(rawThumb, src)
        if (src && !items.some((it) => it.src === src)) {
          items.push({
            src,
            thumb: thumb || src,
            alt: g.alt || g.title || 'Galería del proyecto',
            title: g.title || g.alt || '',
          })
        }
      })
    }

    return items
  }, [activePlanta, projectGallery])

  // Reset image index to 0 when planta or project changes
  useEffect(() => {
    setImgIndex(0)
  }, [selected, currentProjectKey])

  const appliedUrlPlantaRef = useRef(false)

  // Resolve selected index from URL planta ID (once) or external selection once filteredPlantas load
  useEffect(() => {
    if (!filteredPlantas.length) return
    const shouldApplyUrlPlanta = !appliedUrlPlantaRef.current && urlPlantaId != null
    const targetPlantaId = selection?.planta?.id ?? (shouldApplyUrlPlanta ? urlPlantaId : null)
    const idx = targetPlantaId != null
      ? Math.max(0, filteredPlantas.findIndex((p) => p.id === targetPlantaId))
      : 0
    setSelected(idx >= 0 ? idx : 0)
    setImgIndex(0)

    if (shouldApplyUrlPlanta) {
      const planta = filteredPlantas.find((p) => p.id === urlPlantaId)
      if (planta) {
        appliedUrlPlantaRef.current = true
        setFilters({
          comuna: planta.proyecto?.comuna || '',
          proyecto: planta.proyecto?.name || '',
          tipologia: '',
          orientacion: '',
          precio: '',
        })
      }
    }
  }, [filteredPlantas, urlPlantaId, selection?.planta?.id])

  // Update URL when selection changes — only if user navigated to a specific planta or has filters
  useEffect(() => {
    if (urlPlantaId != null || hasFilters) {
      updateUrl(activePlanta?.id, activeProject?.slug)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, filteredPlantas, activeProject])

  const lastAppliedSelectionRef = useRef(selection)

  // External selection ({ planta?, project? }) — apply filters, scroll into view when planta-driven
  useEffect(() => {
    if (!universal || !selection) return
    if (selection === lastAppliedSelectionRef.current) return
    lastAppliedSelectionRef.current = selection
    const next = filtersFromSelection(selection)
    if (!next) return
    const same = ['comuna', 'proyecto', 'tipologia', 'orientacion', 'precio'].every(
      (k) => JSON.stringify(next[k] ?? '') === JSON.stringify(filters[k] ?? '')
    )
    if (!same) {
      setFiltering(true)
      setFilters(next)
    }
    if (selection.planta) {
      ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [universal, selection]) // eslint-disable-line react-hooks/exhaustive-deps

  const openGallery = (e) => {
    e.preventDefault()
    e.stopPropagation()
    const images = (galleryItems.length > 0
      ? galleryItems.map((it) => ({ src: it.src, thumb: it.thumb, caption: it.title || it.alt, type: 'image' }))
      : [{ src: mainImage, type: 'image' }]
    ).filter((it) => Boolean(it.src))
    if (!images.length) return
    const targetIdx = Math.max(0, Math.min(imgIndex, images.length - 1))
    Fancybox.show(images, { startIndex: targetIdx })
  }

  // Navigate between plantas — show loading effect until the new image loads
  const changePlanta = (dir) => {
    const next = Math.min(filteredPlantas.length - 1, Math.max(0, selected + dir))
    if (next === selected || switching) return
    setSwitching(true)
    setSelected(next)
    setImgIndex(0)
  }

  // Safety: never get stuck in loading state (cached or failed images)
  useEffect(() => {
    if (!switching) return
    const t = setTimeout(() => setSwitching(false), 2000)
    return () => clearTimeout(t)
  }, [switching, selected])

  const activeGalleryItem = galleryItems[imgIndex] || galleryItems[0]
  const mainImage = activeGalleryItem?.src || PLACEHOLDER_FLOORPLAN

  const content = (
    <div className="container g-4">
      {/* Header: Title (col-lg-3) + Filters (col-lg-6) + Filter Actions (col-lg-3) */}
      <div className="row g-4 align-items-end mb-4 lb-proj-det-cot-filters-row" animation="fade-up">
        <div className="col-lg-3 lb-proj-det-cot-title-col">
          {displayData.title && (
            <ScrollAnim as="h3" className="lb-proj-det-cot-title mb-0" dangerouslySetInnerHTML={{ __html: displayData.title }} />
          )}
          {displayData.subtitle && (
            <SplitTitle as="h2" className="lb-inn-proyecto__title mb-0" dangerouslySetInnerHTML={{ __html: displayData.subtitle }} />
          )}
        </div>

        {displayData.filters && (
          <ScrollAnim as="div" className="col-lg-6 lb-proj-det-cot-filters-col">
            <div className="lb-proj-det-cot-filters">
              {(isPendingFetch && !universal) ? (
                <div className="lb-proj-det-cot-loading d-flex align-items-center gap-2">
                  <span className="spinner-border spinner-border-sm" role="status" />
                  <span className="text-muted small">Cargando plantas…</span>
                </div>
              ) : (
                <div className="d-flex flex-wrap gap-2 flex-grow-1 align-items-end">
                  {universal ? (<>
                    <FilterDropdown
                      label="Comuna"
                      placeholder="Todas las comunas"
                      options={filterOptions.comuna}
                      selected={filters.comuna}
                      isMulti
                      onSelect={(v) => selectFilter((f) => ({ ...f, comuna: v, proyecto: '' }))}
                    />
                    <FilterDropdown
                      label="Proyecto"
                      placeholder="Todos los proyectos"
                      options={filterOptions.proyecto}
                      selected={filters.proyecto}
                      onSelect={(v) => selectFilter((prev) => ({ ...prev, proyecto: v, tipologia: '', orientacion: '' }))}
                    />
                    <FilterDropdown
                      label="Tipología"
                      placeholder="Todas las tipologías"
                      options={filterOptions.tipologia}
                      selected={filters.tipologia}
                      isMulti
                      onSelect={(v) => selectFilter((f) => ({ ...f, tipologia: v }))}
                    />
                    <FilterDropdown
                      label="Orientación"
                      placeholder="Todas las orientaciones"
                      options={filterOptions.orientacion}
                      selected={filters.orientacion}
                      onSelect={(v) => selectFilter((f) => ({ ...f, orientacion: v }))}
                    />
                  </>) : (<>
                    <FilterDropdown
                      label="Tipología"
                      placeholder="Todas las tipologías"
                      options={apiId ? filterOptions.tipologia : displayData.filters.row1[0].options}
                      selected={filters.tipologia}
                      onSelect={(v) => setFilters((f) => ({ ...f, tipologia: v }))}
                    />
                    <FilterDropdown
                      label="Tipo de producto"
                      placeholder="Todos los tipos de producto"
                      options={apiId ? filterOptions.producto : displayData.filters.row1[1].options}
                      selected={filters.producto}
                      onSelect={(v) => selectFilter((f) => ({ ...f, producto: v }))}
                    />
                    <FilterDropdown
                      label="Piso"
                      placeholder="Todos los pisos"
                      options={apiId ? filterOptions.piso.map(String) : displayData.filters.row2[0].options}
                      selected={filters.piso ? String(filters.piso) : ''}
                      onSelect={(v) => selectFilter((f) => ({ ...f, piso: v }))}
                    />
                    <FilterDropdown
                      label="Planta"
                      placeholder="Todas las plantas"
                      options={apiId ? filterOptions.planta : displayData.filters.row2[1].options}
                      selected={filters.planta}
                      onSelect={(v) => selectFilter((f) => ({ ...f, planta: v }))}
                    />
                  </>)}
                </div>
              )}
            </div>
          </ScrollAnim>
        )}

        <ScrollAnim as="div" className="col-lg-3 lb-proj-det-cot-filter-actions-col">
          {!(isPendingFetch && !universal) && (
            <div className="d-flex align-items-center justify-content-between gap-2 gap-md-3 w-100 flex-wrap">
              <span className="badge text-bg-dark d-inline-flex align-items-center gap-1 lb-proj-det-filter-badge" {...hover(countIconRef)}>
                <MapPinHouseIcon ref={countIconRef} size={14} />
                {showSkeleton ? 'Buscando plantas…' : (isPendingFetch && !plantas.length) ? '…' : fetchError ? 'Error de carga' : !(universal || apiId) ? 'Filtros demo' : (universal && !hasFilters) ? '—' : filteredPlantas.length === 0 ? '0 deptos encontrados' : `${Math.min(selected, filteredPlantas.length - 1) + 1}/${filteredPlantas.length} depto${filteredPlantas.length !== 1 ? 's' : ''} encontrado${filteredPlantas.length !== 1 ? 's' : ''}`}
              </span>
              <div className="d-flex align-items-center gap-2">
                {onModifySearch && (
                  <button
                    type="button"
                    className="btn btn-outline-dark btn-sm text-decoration-none d-inline-flex align-items-center"
                    onClick={onModifySearch}
                  >
                    Modificar búsqueda
                  </button>
                )}
                <button
                  className="btn btn-outline-danger btn-sm text-decoration-none d-inline-flex align-items-center lb-proj-det-filter-reset"
                  disabled={!hasFilters}
                  onClick={() => {
                    selectFilter(EMPTY_FILTERS)
                    if (window.location.pathname.startsWith('/cotizador')) {
                      window.history.replaceState(null, '', '/cotizador/')
                    }
                    onReset?.()
                  }}
                >
                  <RotateCcw size={13} className="me-1" />
                  Limpiar
                </button>
              </div>
            </div>
          )}
        </ScrollAnim>
      </div>

      {/* Alert Banner when filters produce 0 plants */}
      {hasFilters && filteredPlantas.length === 0 && !showSkeleton && !fetchError && (
        <div className="alert alert-warning border-0 shadow-sm rounded-4 p-4 mb-4 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 lb-proj-det-cot-empty-alert">
          <div className="d-flex align-items-start gap-3">
            <AlertCircle size={28} className="text-warning flex-shrink-0 mt-1" />
            <div>
              <h4 className="h6 fw-bold mb-1 text-dark">
                {filters.proyecto
                  ? `El proyecto "${filters.proyecto}" no cuenta con unidades disponibles para estos filtros`
                  : (Array.isArray(filters.comuna) ? filters.comuna.length : filters.comuna)
                    ? `No encontramos departamentos en "${Array.isArray(filters.comuna) ? filters.comuna.join(', ') : filters.comuna}" con estos filtros`
                    : 'No encontramos departamentos para la combinación de filtros seleccionada'}
              </h4>
              <p className="small text-muted mb-0">
                {filters.tipologia
                  ? 'Prueba cambiando el número de dormitorios o la orientación para ver las plantas disponibles.'
                  : 'Modifica o limpia los filtros para explorar otras alternativas del catálogo.'}
              </p>
            </div>
          </div>
          <div className="d-flex flex-wrap align-items-center gap-2 flex-shrink-0">
            {filters.tipologia && (
              <button
                type="button"
                className="btn btn-sm btn-outline-dark"
                onClick={() => selectFilter((f) => ({ ...f, tipologia: '' }))}
              >
                Quitar filtro dormitorios
              </button>
            )}
            {filters.proyecto && (
              <button
                type="button"
                className="btn btn-sm btn-outline-dark"
                onClick={() => selectFilter((f) => ({ ...f, tipologia: '', orientacion: '', precio: '' }))}
              >
                Ver todo {filters.proyecto}
              </button>
            )}
            <button
              type="button"
              className="btn btn-sm btn-outline-danger"
              onClick={() => {
                selectFilter(EMPTY_FILTERS)
                onReset?.()
              }}
            >
              Limpiar filtros
            </button>
          </div>
        </div>
      )}

      {/* Main row: planta y esquicio unificados (ratio 133:60) + details */}
      <div className="mb-4 row g-4 lb-proj-det-cot-main" id="detalle-cot">
        {/* Floor plan card unificada */}
        <div className="col-lg-9 lb-proj-det-cot-plan-card">
          {showSkeleton ? (
            <div className="lb-proj-det-cot-no-results text-center py-5 d-flex flex-column align-items-center justify-content-center bg-white rounded-3 border" style={{ minHeight: '380px' }}>
              <div className="spinner-border text-danger mb-3" role="status" aria-hidden="true" />
              <h5 className="fw-bold mb-1">Buscando plantas...</h5>
              <p className="text-muted small mb-0">Consultando unidades disponibles…</p>
            </div>
          ) : fetchError ? (
            <div className="lb-proj-det-cot-no-results text-center py-5 d-flex flex-column align-items-center justify-content-center bg-white rounded-3 border" style={{ minHeight: '380px' }}>
              <div className="rounded-circle bg-light p-3 mb-3 d-inline-flex">
                <AlertCircle size={36} className="text-danger opacity-75" />
              </div>
              <h5 className="fw-bold mb-2">No pudimos cargar las plantas disponibles</h5>
              <p className="text-muted small mb-3" style={{ maxWidth: '440px' }}>
                Ocurrió un problema temporal de conexión al consultar las unidades disponibles. Intenta nuevamente.
              </p>
              <button
                type="button"
                className="btn btn-outline-danger btn-sm px-4 d-inline-flex align-items-center gap-1"
                onClick={() => {
                  setFetchError(null)
                  setLoadedUrl(null)
                  setRetryTick((c) => c + 1)
                }}
              >
                <RotateCcw size={14} />
                Reintentar
              </button>
            </div>
          ) : filteredPlantas.length === 0 ? (
            <div className="lb-proj-det-cot-no-results text-center py-5 d-flex flex-column align-items-center justify-content-center bg-white rounded-3 border" style={{ minHeight: '380px' }}>
              <div className="rounded-circle bg-light p-3 mb-3 d-inline-flex">
                <Building2 size={36} className="text-secondary opacity-75" />
              </div>
              <h5 className="fw-bold mb-2">Sin plantas encontradas</h5>
              <p className="text-muted small mb-3" style={{ maxWidth: '440px' }}>
                {filters.proyecto
                  ? `No existen unidades que coincidan con los filtros en ${filters.proyecto}. Selecciona otra tipología o explora otros proyectos.`
                  : 'Ajusta los filtros arriba para encontrar departamentos disponibles en esta ubicación.'}
              </p>
              <div className="d-flex flex-wrap gap-2 justify-content-center">
                {filters.tipologia && (
                  <button
                    type="button"
                    className="btn btn-dark btn-sm px-3"
                    onClick={() => selectFilter((f) => ({ ...f, tipologia: '' }))}
                  >
                    Ver todas las tipologías
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm px-3"
                  onClick={() => {
                    selectFilter(EMPTY_FILTERS)
                    onReset?.()
                  }}
                >
                  Restablecer búsqueda
                </button>
              </div>
            </div>
          ) : (
            <div
              onClick={openGallery}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  openGallery()
                }
              }}
              className="lb-img-trigger d-block"
              style={{ cursor: mainImage ? 'zoom-in' : 'default' }}
              role="button"
              tabIndex={0}
            >
              {switching && <div className="lb-skeleton lb-proj-det-cot-plan-loading" aria-hidden="true" />}
              <img
                src={mainImage || PLACEHOLDER_FLOORPLAN}
                alt={activePlanta?.name ? `Planta ${activePlanta.name}${activePlanta.programa ? ` - ${activePlanta.programa}` : ''}${selection?.project?.name ? ` - Edificio ${selection.project.name}` : ''}` : 'Planta arquitectónica del departamento'}
                className={`lb-proj-det-cot-plan-img w-100 lb-img-interactive object-fit-contain ${switching ? ' is-loading' : ''}`}
                onLoad={() => setSwitching(false)}
                loading="lazy"
                decoding="async"
              />
              {mainImage && (
                <span className="lb-img-zoom-badge" aria-label="Ampliar imagen" title="Ampliar imagen">
                  <ZoomIn size={16} />
                </span>
              )}
            </div>
          )}
          {filteredPlantas.length > 1 && (<>
            <button
              className="lb-proj-det-gallery-arrow lb-proj-det-gallery-arrow--prev"
              onClick={() => changePlanta(-1)}
              disabled={selected <= 0}
              aria-label="Planta anterior"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              className="lb-proj-det-gallery-arrow lb-proj-det-gallery-arrow--next"
              onClick={() => changePlanta(1)}
              disabled={selected >= filteredPlantas.length - 1}
              aria-label="Planta siguiente"
            >
              <ChevronRight size={20} />
            </button>
          </>)}
        </div>

        {/* Details grid */}
        <div className="col-lg-3 lb-proj-det-cot-details">
          <ScrollAnim as="div" className="lb-proj-det-cot-detail-grid">
            {universal && (
              <div
                className="lb-proj-det-cot-detail-item lb-proj-det-cot-detail-item--project d-flex align-items-center gap-2"
                style={{ gridColumn: '1 / -1' }}
              >
                <span className="lb-proj-det-cot-detail-icon" data-icon="building">
                  <Building2 size={24} />
                </span>
                <div className="d-flex flex-column">
                  <span className="lb-proj-det-cot-detail-label">Proyecto</span>
                  <span className="lb-proj-det-cot-detail-value">
                    {activePlanta?.proyecto?.name || activeProject?.name || (Array.isArray(filters.proyecto) ? filters.proyecto[0] : filters.proyecto) || '—'}
                  </span>
                </div>
              </div>
            )}
            {(displayData.details?.length ? displayData.details : DEFAULT_EMPTY_DETAILS).map((d) => (
              <div key={d.label} className="lb-proj-det-cot-detail-item d-flex align-items-center gap-2">
                <span className="lb-proj-det-cot-detail-icon" data-icon={d.icon}>
                  {(() => { const Icon = DETAIL_ICONS[d.icon] ?? Layers; return <Icon size={24} /> })()}
                </span>
                <div className="d-flex flex-column">
                  <span className="lb-proj-det-cot-detail-label">{d.label}</span>
                  <span className="lb-proj-det-cot-detail-value">{d.value}</span>
                </div>
              </div>
            ))}
          </ScrollAnim>

          {/* Pricing */}
          <ScrollAnim as="div" className="lb-proj-det-cot-pricing mt-4">
            <div className="row align-items-end">
              {displayData.pricing?.price && (
                <div className="col-md d-flex d-md-block align-items-baseline justify-content-between gap-2 mb-2 mb-md-0">
                  <span className="lb-proj-det-cot-price-label">
                    {displayData.pricing?.label || 'Precio'}
                    <span className="d-md-none">:</span>
                  </span>
                  <div className="lb-proj-det-cot-price-row d-flex justify-content-between align-items-center">
                    <h2 className="lb-proj-det-cot-price mb-0">{displayData.pricing.price}</h2>
                  </div>
                </div>
              )}
              <div className="col-md">
                {cotizaUrl && activePlanta && displayData.pricing?.price ? (
                  <a
                    href={cotizaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-utm-event="cotizar_click"
                    className="btn btn-primary w-100 lb-proj-det-cot-cta text-decoration-none"
                  >
                    {displayData.ctaText || 'Cotizar'}
                  </a>
                ) : (
                  <button
                    type="button"
                    className="btn btn-primary w-100 lb-proj-det-cot-cta"
                    disabled
                  >
                    {displayData.ctaText || 'Cotizar'}
                  </button>
                )}
              </div>
            </div>
          </ScrollAnim>
        </div>

        {/* Bottom row: vistas 3D + thumbnails + acciones */}
        <div className="col-lg-9 lb-proj-det-cot-bottom d-flex flex-column flex-md-row align-items-stretch align-items-md-center justify-content-between gap-3">
          <div className="flex-shrink-0">
            <ActionButton className="w-100" icon={TelescopeIcon} disabled={!activePlanta} onClick={() => activePlanta && setShowVistas(true)}>
              Vistas por piso de tu Dpto
            </ActionButton>
          </div>
          <div className="lb-proj-det-cot-thumbs d-flex gap-2 flex-wrap justify-content-center justify-content-md-end">
            {galleryItems.map((item, idx) => (
              <button
                key={idx}
                type="button"
                className={`lb-proj-det-cot-thumb${imgIndex === idx ? ' lb-proj-det-cot-thumb--active' : ''}`}
                onClick={() => setImgIndex(idx)}
                aria-label={item.title || item.alt || `Imagen ${idx + 1}`}
                title={item.title || item.alt || `Imagen ${idx + 1}`}
              >
                <img src={item.thumb || item.src} alt={item.alt || `Miniatura ${idx + 1}`} width="64" height="64" loading="lazy" />
              </button>
            ))}
          </div>
        </div>

        <div className="col-lg-3 lb-proj-det-cot-bottom d-flex justify-content-start">
          <div className="btn-group w-100" role="group" aria-label="Acciones">
            <ActionButton
              icon={DownloadIcon}
              href={brochureUrl || undefined}
              target={brochureUrl ? '_blank' : undefined}
              download={brochureUrl ? brochureDownloadName : undefined}
              disabled={!brochureUrl}
            >
              Descargar Brochure
            </ActionButton>
            <ActionButton
              variant="btn-outline-primary"
              icon={ExternalLinkIcon}
              iconRef={shareIconRef}
              onClick={() => setShowShare(true)}
            >
              <span className="small me-2">{displayData.pricing?.shareLabel || 'Compartir'}</span>
            </ActionButton>
          </div>
        </div>
      </div>

      {/* Plantas relacionadas */}
      {plantasRelacionadas?.length > 0 && (
        <div className="row g-4 mt-2" animation="fade-up">
          <SplitTitle as="h3" className="lb-proj-det-cot-plantas-title mb-3 col-12" text='Plantas relacionadas' />
          {plantasRelacionadas.slice(0, 3).map((p, i) => (
            <div key={i} className="col-md-6 col-lg-4">
              <button
                className="card h-100 lb-proj-det-cot-planta-card"
                onClick={() => { setActiveData(p.data); setSelected(0) }}
              >
                {p.image && <img src={resolveUrl(p.image)} alt={p.label} className="card-img-top" loading="lazy" />}
                <div className="card-body">
                  <SplitTitle as='h5' className="card-title mb-0" text={p.label} />
                </div>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )

  return (
    <section className={`lb-proj-det-cotizador pt-4 pb-1 pt-md-5 ${className}`.trim()} id="cotizador" ref={ref}>
      {content}

      {createPortal(
        <BsModal show={showShare} onHide={() => setShowShare(false)} labelledBy="lb-share-title" dialogClassName="modal-dialog-centered modal-dialog-scrollable" contentClassName="lb-share-modal">
              <div className="modal-header border-0">
                <h5 id="lb-share-title" className="modal-title">Compartir</h5>
                <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Cerrar" />
              </div>
              <div className="modal-body">
                <div className="row g-3 text-center">
                  <div className="col-6 col-md-3">
                    <ShareButton icon={WhatsAppIcon} label="WhatsApp" href={`https://wa.me/?text=${encodeURIComponent(shareUrl)}`} />
                  </div>
                  <div className="col-6 col-md-3">
                    <ShareButton icon={MailIcon} label="Email" href={`mailto:?subject=Mira%20este%20departamento&body=${encodeURIComponent(shareUrl)}`} />
                  </div>
                  <div className="col-12">
                    <div className="input-group">
                      <input type="text" className="form-control" readOnly value={shareUrl} aria-label="Enlace para copiar" />
                      <button className="btn btn-outline-dark" type="button" onClick={copyLink}>
                        {copied ? '✓ Copiado' : 'Copiar'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
        </BsModal>,
        document.body
      )}

      {/* MODAL VISTAS POR PISO */}
      {createPortal(
        <BsModal show={showVistas} onHide={() => setShowVistas(false)} labelledBy="lb-vistas-title" dialogClassName="modal-xl modal-dialog-centered modal-fullscreen-sm-down modal-dialog-scrollable" contentClassName="overflow-hidden">
              <div className="modal-header">
                <h5 id="lb-vistas-title" className="modal-title">
                  Vista por piso — Piso {activePlanta?.piso ?? '—'} · {activePlanta?.name || displayData.title}
                </h5>
                <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Cerrar" />
              </div>
              <div className="modal-body p-0">
                {!showVistas ? null : activePlanta?.vista_360_url ? (
                  <iframe
                    src={activePlanta.vista_360_url}
                    title={`Vista 360 piso ${activePlanta?.piso}`}
                    className="w-100"
                    style={{ height: 'min(70dvh, 760px)', border: 0 }}
                    allowFullScreen
                    allow="fullscreen; xr-spatial-tracking; gyroscope; accelerometer"
                  />
                ) : (
                  <Suspense
                    fallback={(
                      <div className="d-flex flex-column align-items-center justify-content-center gap-3" style={{ height: 'min(70dvh, 760px)', background: '#090d16' }}>
                        <span className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }} role="status" />
                        <span className="small text-white-50">Cargando vista…</span>
                      </div>
                    )}
                  >
                    <WindowPanViewer planta={activePlanta} />
                  </Suspense>
                )}
              </div>
        </BsModal>,
        document.body
      )}
    </section>
  )
}
