import { motion, AnimatePresence } from 'motion/react'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ScrollAnim from '../ScrollAnim.jsx'
import ProjectCard from '../ProjectCard.jsx'
import ProjectCardSkeleton from '../ProjectCardSkeleton.jsx'
import { fetchProjectsCatalog } from '../../lib/apiFetch.js'
import { groupByComuna, mapApiProject, sortProjectsByCustomOrder, matchTipologia, matchPrecio, matchComuna, formatComuna, filterProjectsByCategory, getDynamicPriceRanges } from '../../lib/projectUtils.js'
import SplitTitle from '../SplitTitle.jsx'

/** Fetch raw projects from API when not supplied by parent */
function useInternalApiProjects(enabled) {
  const [state, setState] = useState({ data: null, loading: enabled, error: null })

  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    fetchProjectsCatalog().then(({ data: all, error }) => {
      if (cancelled) return
      if (error || !Array.isArray(all)) {
        setState({ data: null, loading: false, error })
        return
      }
      setState({ data: all, loading: false, error: null })
    })
    return () => { cancelled = true }
  }, [enabled])

  return state
}

const ZONA_OPTIONS = [
  { value: 'santiago', label: 'Santiago' },
  { value: 'sur', label: 'Sur de Chile' },
]

function normalizeZoneParam(val) {
  if (!val) return ''
  const v = String(val).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim()
  if (v === 'santiago' || v.includes('metropolitana') || v === 'rm') return 'santiago'
  if (v === 'sur' || v.includes('sur') || v.includes('los-lagos') || v.includes('los lagos') || v.includes('region')) return 'sur'
  return v
}

function getProjectZone(p) {
  if (p?.zona) return normalizeZoneParam(p.zona)
  if (p?.region) return normalizeZoneParam(p.region)
  return ''
}

/** Build dynamic filter options from real API data */
function useDynamicFilters(rawProjects, activeZone) {
  return useMemo(() => {
    if (!rawProjects) return []
    const scoped = activeZone ? rawProjects.filter((p) => getProjectZone(p) === activeZone) : rawProjects
    const comunas = [...new Set(scoped.map((p) => formatComuna((p.comuna || 'Otros').trim())))].sort((a, b) => a.localeCompare(b, 'es'))
    const tipologias = [...new Set(
      scoped.flatMap((p) => (p.tipologias || []).map((t) => t.programa).filter((t) => t && t !== 'LOCAL'))
    )].sort()
    const rangos = getDynamicPriceRanges(scoped)
    return [
      { id: 'comuna', label: 'Comuna', options: comunas },
      { id: 'tipo', label: 'Tipología', options: tipologias },
      { id: 'precio', label: 'Precio UF', options: rangos },
    ]
  }, [rawProjects, activeZone])
}

/** Filter raw projects by searchParams and optionally group by comuna/zone */
function useFilteredProjects(searchParams, rawProjects, groupByZone, category = 'todos') {
  return useMemo(() => {
    const zona = normalizeZoneParam(searchParams.get('zona') || searchParams.get('region'))
    const ubicacion = searchParams.get('ubicacion') || searchParams.get('comuna')
    const tipo = searchParams.get('tipo') || searchParams.get('tipologia')
    const precio = searchParams.get('precio')
    const urlCat = searchParams.get('categoria') || searchParams.get('tab')
    const effectiveCat = category && category !== 'todos' ? category : (urlCat || 'todos')

    let baseProjects = rawProjects || []
    if (effectiveCat && effectiveCat !== 'todos') {
      baseProjects = filterProjectsByCategory(baseProjects, effectiveCat)
    }

    const filtered = baseProjects.filter((p) => {
      if (zona && getProjectZone(p) !== zona) return false
      if (ubicacion && !matchComuna(p.comuna, ubicacion)) return false
      if (tipo && !(p.tipologias || []).some((t) => matchTipologia(t.programa, tipo))) return false
      if (precio && !matchPrecio(p.precio_desde, precio)) return false
      return true
    })

    if (groupByZone) {
      const groups = groupByComuna(filtered)
      groups.forEach((g) => {
        g.projects = sortProjectsByCustomOrder(g.projects)
      })
      return { groups, flat: [], count: filtered.length }
    }

    const flat = sortProjectsByCustomOrder(filtered.map(mapApiProject))

    return { groups: [], flat, count: flat.length }
  }, [searchParams, rawProjects, groupByZone, category])
}

export default function ProjectsCatalog({
  projects: externalProjects,
  loading: externalLoading,
  error: externalError,
  groupByZone = true,
  category = 'todos',
  onReset,
  title = '',
  id = 'proyectos',
  className = '',
}) {
  const [searchParams, setSearchParams] = useSearchParams()
  const internalFetch = useInternalApiProjects(!externalProjects)

  const rawProjects = externalProjects ?? internalFetch.data
  const projectsLoading = externalLoading ?? (externalProjects ? false : internalFetch.loading)
  const projectsError = externalError ?? internalFetch.error

  const activeZone = normalizeZoneParam(searchParams.get('zona') || searchParams.get('region'))
  const dynamicFilters = useDynamicFilters(rawProjects, activeZone)
  const { groups: filteredGroups, flat: filteredFlat, count: filteredCount } = useFilteredProjects(
    searchParams,
    rawProjects,
    groupByZone,
    category
  )
  const hasFilters = [...searchParams.keys()].length > 0 || (category && category !== 'todos')

  return (
    <section className={`lb-featured container-fluid pb-4 pt-1 pb-md-5 ${className}`.trim()} id={id}>
      <div className="container d-flex flex-column">
        <SplitTitle as="h2" className='mb-3 pb-3'>{title || 'Proyectos'}</SplitTitle>
        {/* Filter bar */}
        <div className="d-flex flex-wrap gap-2 align-items-center justify-content-between lb-filter-bar bg-white rounded-3 shadow-sm p-3 mb-4">
          <div className="d-flex flex-wrap gap-2 align-items-center flex-fill">
            <select
              className="form-select form-select-sm border-0 bg-transparent w-auto"
              aria-label="Zona"
              value={activeZone}
              onChange={(e) => {
                const next = new URLSearchParams(searchParams)
                next.delete('region')
                next.delete('ubicacion')
                next.delete('comuna')
                if (e.target.value) next.set('zona', e.target.value)
                else next.delete('zona')
                setSearchParams(next)
              }}
            >
              <option value="">Zona</option>
              {ZONA_OPTIONS.map((z) => (
                <option key={z.value} value={z.value}>{z.label}</option>
              ))}
            </select>
            {dynamicFilters.map((f) => {
              const currentVal = f.id === 'comuna'
                ? formatComuna(searchParams.get('comuna') || searchParams.get('ubicacion') || '')
                : (searchParams.get(f.id) || '')
              return (
                <select
                  key={f.id}
                  className="form-select form-select-sm border-0 bg-transparent w-auto"
                  aria-label={f.label}
                  value={currentVal}
                  onChange={(e) => {
                    const next = new URLSearchParams(searchParams)
                    if (f.id === 'comuna') next.delete('ubicacion')
                    if (e.target.value) next.set(f.id, e.target.value)
                    else next.delete(f.id)
                    setSearchParams(next)
                  }}
                >
                  <option value="">{f.label}</option>
                  {f.options.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              )
            })}
          </div>

          {hasFilters && (
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm rounded-pill px-3 ms-auto"
              onClick={() => {
                setSearchParams({})
                onReset?.()
              }}
            >
              Resetear filtros
            </button>
          )}
        </div>

        {projectsLoading ? (
          /* Skeleton grid while API loads */
          <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4 mt-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="col">
                <ProjectCardSkeleton />
              </div>
            ))}
          </div>
        ) : projectsError ? (
          <div className="text-center py-5">
            <p className="text-danger mb-3">No se pudieron cargar los proyectos.</p>
            <button
              type="button"
              className="btn btn-outline-primary btn-sm"
              onClick={() => window.location.reload()}
            >
              Reintentar
            </button>
          </div>
        ) : groupByZone ? (
          <>
            {filteredGroups.map((group, gi) => (
              <div className="d-flex flex-column gap-4 mt-3" key={group.zone}>
                <ScrollAnim as="div" className="d-flex align-items-center justify-content-between" animation="fade-right" delay={gi * 0.1}>
                  <h2 className="mb-0 lb-group-zone">{group.zone}</h2>
                </ScrollAnim>

                <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
                  <AnimatePresence mode="popLayout">
                    {group.projects.map((project) => (
                      <motion.div
                        layout
                        key={project.id || project.name}
                        className="col"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.25, ease: 'easeInOut' }}
                      >
                        <ProjectCard project={project} />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            ))}
          </>
        ) : (
          <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
            <AnimatePresence mode="popLayout">
              {filteredFlat.map((project) => (
                <motion.div
                  layout
                  key={project.id || project.name}
                  className="col"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.25, ease: 'easeInOut' }}
                >
                  <ProjectCard project={project} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {!projectsLoading && !projectsError && filteredCount === 0 && (
          <p className="text-center text-muted py-5">No se encontraron proyectos con los filtros seleccionados.</p>
        )}
      </div>
    </section>
  )
}
