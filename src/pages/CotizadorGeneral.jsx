import { useEffect, useState, useCallback, useMemo } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import Navbar from '../components/layout/Navbar.jsx'
import Footer from '../components/layout/Footer.jsx'
import Cotizador from '../components/proyecto/Cotizador.jsx'
import BuscadorDepartamentos from '../components/cotizador/BuscadorDepartamentos.jsx'
import RelatedProjects from '../components/proyecto/RelatedProjects.jsx'
import ScrollAnim from '../components/ScrollAnim.jsx'
import ProjectsCatalog from '../components/sections/ProjectsCatalog.jsx'
import { useGsapAnimations } from '../hooks/useGsapAnimations.js'
import { useSeo } from '../hooks/useSeo.js'
import { apiFetch } from '../lib/apiFetch.js'
import { formatComuna } from '../lib/projectUtils.js'
import { setFilters, setFilterField, resetFilters } from '../store/slices/filterSlice.js'

const normRegion = (s) =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

const isRmRegion = (region) => {
  const r = normRegion(region)
  return r.includes('metropolitana') || r.includes('santiago') || r === 'rm'
}

/** Fetch projects from API */
function useApiProjects() {
  const [state, setState] = useState({ data: null, loading: true, error: null })

  useEffect(() => {
    let cancelled = false
    apiFetch('/api/v1/proyectos').then(({ data: all, error }) => {
      if (cancelled) return
      if (error || !Array.isArray(all)) {
        setState({ data: null, loading: false, error })
        return
      }
      setState({ data: all, loading: false, error: null })
    })
    return () => { cancelled = true }
  }, [])

  return state
}

export default function CotizadorGeneral() {
  useGsapAnimations()
  useSeo({
    title: 'Cotizador de Departamentos Online | Inmobiliaria Leben',
    description: 'Cotiza tu departamento en línea con Inmobiliaria Leben. Proyectos en el sur de Chile y Santiago con precios actualizados en UF y asesoría comercial personalizada.',
    canonical: '/cotizador',
  })
  const { data: rawProjects, loading: projectsLoading, error: projectsError } = useApiProjects()

  const [activeProject, setActiveProject] = useState(null)
  const [externalPlanta, setExternalPlanta] = useState(null)
  const [searchFilters, setSearchFilters] = useState(null)
  const location = useLocation()
  const [searchParams] = useSearchParams()

  const dispatch = useDispatch()
  const reduxFilters = useSelector((s) => s.filters)

  // Sync incoming URL search params (including ?region=metropolitana / ?region=los-lagos) to Redux filters
  useEffect(() => {
    const urlRegion = searchParams.get('region') || searchParams.get('zona') || ''
    const urlComuna = searchParams.get('comuna') || searchParams.get('ubicacion') || ''
    const urlTipo = searchParams.get('tipologia') || searchParams.get('tipo') || ''
    const urlProyecto = searchParams.get('proyecto') || ''
    const urlPrecio = searchParams.get('precio') || ''
    const urlOrientacion = searchParams.get('orientacion') || ''
    const urlCategoria = searchParams.get('categoria') || searchParams.get('tab') || ''

    if (urlRegion && !urlComuna) {
      if (!Array.isArray(rawProjects) || rawProjects.length === 0) return
      const r = normRegion(urlRegion)
      const matched = isRmRegion(r)
        ? rawProjects.filter((p) => isRmRegion(p.region))
        : (r.includes('los lagos') || r.includes('sur') || r.includes('region'))
          ? rawProjects.filter((p) => p.region && !isRmRegion(p.region))
          : rawProjects.filter((p) => normRegion(p.region).includes(r))
      const matchedComunas = [...new Set(matched.map((p) => formatComuna((p.comuna || '').trim())).filter(Boolean))]
      if (matchedComunas.length > 0) {
        const nextFilters = {
          comuna: matchedComunas,
          tipologia: urlTipo,
          proyecto: urlProyecto,
          precio: urlPrecio,
          orientacion: urlOrientacion,
        }
        setExternalPlanta(null)
        setActiveProject(null)
        setSearchFilters(nextFilters)
        dispatch(setFilters({
          ...nextFilters,
          categoria: urlCategoria || 'todos',
          hasSubmitted: true,
        }))
      }
      return
    }

    if (urlComuna || urlTipo || urlProyecto || urlPrecio || urlOrientacion || urlCategoria) {
      dispatch(setFilters({
        comuna: urlComuna,
        tipologia: urlTipo,
        proyecto: urlProyecto,
        precio: urlPrecio,
        orientacion: urlOrientacion,
        categoria: urlCategoria || 'todos',
        hasSubmitted: !!(urlComuna || urlTipo || urlProyecto || urlPrecio || urlOrientacion),
      }))
    }
  }, [searchParams, rawProjects, dispatch])

  const hasActiveFilters = Boolean(
    (Array.isArray(reduxFilters.comuna) ? reduxFilters.comuna.length : reduxFilters.comuna) ||
    reduxFilters.proyecto ||
    (Array.isArray(reduxFilters.tipologia) ? reduxFilters.tipologia.length : reduxFilters.tipologia) ||
    reduxFilters.orientacion ||
    reduxFilters.precio
  )

  const hasUrlTarget = useMemo(() => {
    return !!location.pathname.match(/\/cotizador\/proyecto\/[^/]+/)
  }, [location.pathname])

  const hasSelection = !!(externalPlanta || searchFilters || (hasActiveFilters && reduxFilters.hasSubmitted) || hasUrlTarget)

  const effectiveFilters = useMemo(() => {
    if (searchFilters) return searchFilters
    if (hasActiveFilters && reduxFilters.hasSubmitted) {
      return {
        comuna: reduxFilters.comuna || '',
        proyecto: reduxFilters.proyecto || '',
        tipologia: reduxFilters.tipologia || '',
        orientacion: reduxFilters.orientacion || '',
        precio: reduxFilters.precio || '',
      }
    }
    return null
  }, [searchFilters, hasActiveFilters, reduxFilters])

  const handleSearch = useCallback((filters) => {
    dispatch(setFilters({ ...filters, hasSubmitted: true }))
    setSearchFilters(filters)
    if (filters.proyecto && rawProjects) {
      const match = rawProjects.find(
        (p) => (p.name || '').trim().toLowerCase() === filters.proyecto.trim().toLowerCase()
      )
      if (match) setActiveProject(match)
    }
    // Smooth scroll to cotizador
    setTimeout(() => {
      const el = document.getElementById('detalle-cot') || document.getElementById('cotizador-gral')
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 100)
  }, [dispatch, rawProjects])

  const handleModifySearch = useCallback(() => {
    dispatch(setFilterField({ field: 'hasSubmitted', value: false }))
    setExternalPlanta(null)
    setSearchFilters(null)
    setActiveProject(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [dispatch])

  const handleReset = useCallback(() => {
    dispatch(resetFilters())
    setExternalPlanta(null)
    setSearchFilters(null)
    setActiveProject(null)
  }, [dispatch])

  const handleCotizadorFilterChange = useCallback((newFilters) => {
    dispatch(setFilters({ ...newFilters, hasSubmitted: true }))
    setSearchFilters((prev) => ({ ...prev, ...newFilters }))
  }, [dispatch])

  useEffect(() => {
    if (!location.hash) return
    const id = location.hash.replace('#', '')
    const scroll = () => {
      if (id === 'cotizador-gral') {
        window.scrollTo({ top: 0, behavior: 'smooth' })
        return true
      }
      const el = document.getElementById(id)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
        return true
      }
      return false
    }
    if (!scroll()) {
      const t1 = setTimeout(scroll, 150)
      const t2 = setTimeout(scroll, 450)
      return () => {
        clearTimeout(t1)
        clearTimeout(t2)
      }
    }
  }, [location.hash])

  const handleProjectChange = useCallback((p) => {
    setActiveProject((prev) => (prev?.id === p?.id && prev?.slug === p?.slug ? prev : p))
  }, [])
  const handleCotizarPlanta = useCallback((planta) => setExternalPlanta(planta), [])

  const selectionProp = useMemo(() => {
    if (externalPlanta) return { planta: externalPlanta }
    if (effectiveFilters) return { filters: effectiveFilters }
    return undefined
  }, [externalPlanta, effectiveFilters])

  return (
    <>
      <Navbar />
      <main className="lb-cot-gen" id="cotizador-gral">
        {/* Banner encima del cotizador */}
        <section className={`lb-cot-gen-banner position-relative ${!hasSelection ? 'lb-cot-gen-banner--expanded' : ''}`}>
          <div className="lb-cot-gen-banner__bg" />
          <div className="lb-cot-gen-banner__overlay" />
          <div className="container position-relative lb-cot-gen-banner__content">
            <ScrollAnim animation="fade-up">
              <span className="lb-cot-gen-banner__eyebrow">COTIZADOR ONLINE</span>
              <h1 className="lb-cot-gen-banner__title">Encuentra tu espacio ideal en simples pasos</h1>
              <p className="lb-cot-gen-banner__subtitle">
                Simula tu financiamiento y encuentra el departamento perfecto para ti
              </p>
            </ScrollAnim>
          </div>
          {hasSelection && <div className="lb-cot-gen-banner__arrow" aria-hidden="true" />}
        </section>

        {/* Buscador de departamentos estilo card flotante cuando no hay planta seleccionada */}
        {!hasSelection ? (
          <section className="lb-buscador-search-section pb-5" id="formulario-busqueda">
            <div className="container">
              <ScrollAnim animation="fade-up">
                <BuscadorDepartamentos
                  projects={rawProjects || []}
                  onSearch={handleSearch}
                  onCategoryChange={(cat) => dispatch(setFilterField({ field: 'categoria', value: cat }))}
                  initialFilters={effectiveFilters || reduxFilters || {}}
                />
              </ScrollAnim>
            </div>
          </section>
        ) : (
          <Cotizador
            universal
            projects={rawProjects}
            onProjectChange={handleProjectChange}
            selection={selectionProp}
            onReset={handleReset}
            onModifySearch={handleModifySearch}
            onFilterChange={handleCotizadorFilterChange}
          />
        )}

        {activeProject && (
          <>
            <RelatedProjects
              data={{
                eyebrow: `Alternativas en `.trim(),
                highlight: activeProject.comuna || '',
                title: 'Proyectos similares que te pueden interesar',
                apiId: activeProject.id,
                comuna: activeProject.comuna,
                projectName: activeProject.name,
              }}
              onCotizar={handleCotizarPlanta}
            />
          </>
        )}

        {/* Main Projects Catalog */}
        <hr />
        <ProjectsCatalog
          id="proyectos"
          projects={rawProjects}
          loading={projectsLoading}
          error={projectsError}
          category={reduxFilters.categoria || 'todos'}
          onReset={handleReset}
          groupByZone={false}
        />
      </main>
      <Footer />
    </>
  )
}
