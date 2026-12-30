import { Fragment, useEffect, useState, lazy, Suspense } from 'react'
import { Routes, Route, useLocation, Navigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { setLoaded } from './store/slices/uiSlice.js'
import { useGsapAnimations } from './hooks/useGsapAnimations.js'
import { useTrackingConsent } from './hooks/useTrackingConsent.js'
import { useUtmTagEngine } from './hooks/useUtmTagEngine.js'
import { useSeo } from './hooks/useSeo.js'
import { usePageState } from './hooks/usePageAssets.js'
import { clearApiCache, isDev, resolveApiUrl, subscribeApiLoading } from './lib/apiFetch.js'
import { captureUtmParamsFromUrl, syncUtmConfigFromBackend } from './lib/utmSession.js'

// Layout
import Navbar from './components/layout/Navbar.jsx'
import Footer from './components/layout/Footer.jsx'
import Loader from './components/Loader.jsx'
import PageLoader from './components/PageLoader.jsx'
import CookieConsentModal from './components/cookies/CookieConsentModal.jsx'
import CookieSettingsTrigger from './components/cookies/CookieSettingsTrigger.jsx'
import AnnouncementModal from './components/announcement/AnnouncementModal.jsx'
import CmsSectionModals from './components/common/CmsSectionModals.jsx'
import TerrainErosionCarve from './components/TerrainErosionCarve.jsx'

// Home sections
import Hero from './components/sections/Hero.jsx'
import Diferenciadores from './components/sections/Diferenciadores.jsx'
import Testimonials from './components/sections/Testimonials.jsx'
import CTASection from './components/sections/CTASection.jsx'
import ProjectOfMonthSection from './components/sections/ProjectOfMonthSection.jsx'
import ProjectContentSection from './components/sections/ProjectContentSection.jsx'
import CmsSectionRenderer, { getOrderedSections } from './components/sections/CmsSectionRenderer.jsx'

// Pages — lazy loaded
const ProyectoDetalle = lazy(() => import('./pages/ProyectoDetalle.jsx'))
const Brokers = lazy(() => import('./pages/Brokers.jsx'))
const Invest = lazy(() => import('./pages/Invest.jsx'))
const Login = lazy(() => import('./pages/Login.jsx'))
const Perfil = lazy(() => import('./pages/Perfil.jsx'))
const CotizadorGeneral = lazy(() => import('./pages/CotizadorGeneral.jsx'))
const StaticPage = lazy(() => import('./pages/StaticPage.jsx'))
const Nosotros = lazy(() => import('./pages/Nosotros.jsx'))
const CookiesPage = lazy(() => import('./pages/CookiesPage.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))

// Secciones del home: el orden lo define sort_order del back (/admin/content-pages).
const HOME_SECTIONS = {
  diferenciadores: (section) => <Diferenciadores section={section} />,
  testimonials: () => <Testimonials />,
  banner_cta: (section, { loading }) => <CTASection section={section} loading={loading} />,
  project_of_month: (section) => <ProjectOfMonthSection section={section} />,
  project_content: (section) => <ProjectContentSection section={section} />,
}
const DEFAULT_HOME_ORDER = ['diferenciadores', 'testimonials', 'banner_cta', 'project_of_month', 'project_content']

function Home() {
  const { page: homePage, loading: homeLoading } = usePageState('home')
  const isHomeWaiting = homeLoading && !homePage
  const orderedSections = homePage?.sections?.length
    ? getOrderedSections(homePage)
    : DEFAULT_HOME_ORDER.map((key) => ({ key }))
  useSeo({
    title: 'Departamentos y Proyectos en Venta en Chile',
    description: 'Venta de departamentos y proyectos residenciales en el sur de Chile y Santiago. Diseños sustentables, alta calidad y asesoría personalizada con Inmobiliaria Leben.',
    canonical: '/',
    schema: [
      {
        '@context': 'https://schema.org',
        '@type': 'RealEstateAgent',
        '@id': 'https://ileben.cl/#organization',
        name: 'Inmobiliaria Leben',
        legalName: 'Leben Grupo Inmobiliario',
        url: 'https://ileben.cl',
        logo: '/images/brand/leben_bptl_pro_new.svg',
        image: 'https://ileben.cl/images/home/hero-institucional.jpg',
        description: 'Desarrollador y gestor inmobiliario con proyectos residenciales de alta gama en el sur y centro de Chile.',
        telephone: '+56 9 3950 0089',
        email: 'info@ileben.cl',
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Dr. Manuel Barros Borgoño 386',
          addressLocality: 'Providencia',
          addressRegion: 'Región Metropolitana',
          addressCountry: 'CL',
        },
        openingHoursSpecification: [
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
            opens: '09:00',
            closes: '18:30',
          },
        ],
        sameAs: [
          'https://www.facebook.com/lebeninmobiliaria',
          'https://www.instagram.com/lebeninmobiliaria',
          'https://www.linkedin.com/company/leben-inmobiliaria',
        ],
      },
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        '@id': 'https://ileben.cl/#website',
        url: 'https://ileben.cl',
        name: 'Inmobiliaria Leben',
        publisher: {
          '@id': 'https://ileben.cl/#organization',
        },
      },
    ],
  })

  return (
    <>
      <Hero
        loading={isHomeWaiting}
        title={homePage?.hero?.title || homePage?.title || undefined}
        subtitle={homePage?.hero?.subtitle || homePage?.subtitle || undefined}
        badge={homePage?.badge || undefined}
        video={homePage?.hero?.video_url ? resolveApiUrl(homePage.hero.video_url) : undefined}
        image={homePage?.hero?.image_url ? resolveApiUrl(homePage.hero.image_url) : undefined}
        mobileImage={homePage?.hero?.mobile_image_url ? resolveApiUrl(homePage.hero.mobile_image_url) : undefined}
        poster={homePage?.hero?.image_url ? resolveApiUrl(homePage.hero.image_url) : undefined}
        sectionClass={homePage?.hero?.section_class || ''}
        imageClass={homePage?.hero?.image_class || ''}
      />
      {orderedSections.map((section) => (
        <Fragment key={section.key}>
          {HOME_SECTIONS[section.key]
            ? HOME_SECTIONS[section.key](section, { loading: isHomeWaiting })
            : <CmsSectionRenderer section={section} />}
        </Fragment>
      ))}
    </>
  )
}

function ProyectosRedirect() {
  const { search, hash } = useLocation()
  const params = new URLSearchParams(search)
  const rawRegion = params.get('region')
  if (rawRegion && !params.get('zona')) {
    const r = rawRegion.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim()
    params.delete('region')
    params.set('zona', (r.includes('metropolitana') || r.includes('santiago') || r === 'rm') ? 'santiago' : 'sur')
  }
  const qs = params.toString()
  return <Navigate to={`/cotizador${qs ? `?${qs}` : ''}${hash || '#proyectos'}`} replace />
}

function ApiLoadingSpinner() {
  const [loading, setLoading] = useState(false)
  useEffect(() => subscribeApiLoading(setLoading), [])
  if (!loading) return null
  return (
    <div
      className="position-fixed top-0 start-0 m-2 p-2 rounded-circle bg-dark bg-opacity-75 shadow-sm d-flex align-items-center justify-content-center pe-none"
      style={{ zIndex: 1080 }}
      role="status"
      aria-live="polite"
      aria-label="Cargando datos"
    >
      <span className="spinner-border spinner-border-sm text-danger" aria-hidden="true" />
    </div>
  )
}

export default function App() {
  useGsapAnimations()
  useTrackingConsent()
  useUtmTagEngine()

  const dispatch = useDispatch()

  useEffect(() => {
    // Immediate activation on next frame to eliminate artificial FCP/LCP block
    const raf = requestAnimationFrame(() => dispatch(setLoaded()))
    return () => cancelAnimationFrame(raf)
  }, [dispatch])

  const location = useLocation()

  useEffect(() => {
    captureUtmParamsFromUrl(location.search)
  }, [location.search])

  useEffect(() => {
    syncUtmConfigFromBackend()
  }, [])

  // Keyboard shortcut Ctrl+Shift+K to clear API cache & reload fresh data
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        clearApiCache()
        window.location.reload()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  // Animate .lb-item-divider::after on scroll (works for static & async CMS sections)
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') {
      document.querySelectorAll('.lb-item-divider').forEach((el) => el.classList.add('is-visible'))
      return undefined
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            io.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.15 }
    )

    const observeAll = () => {
      document.querySelectorAll('.lb-item-divider:not(.is-visible)').forEach((el) => io.observe(el))
    }

    observeAll()
    const mo = new MutationObserver(observeAll)
    mo.observe(document.body, { childList: true, subtree: true })

    return () => {
      mo.disconnect()
      io.disconnect()
    }
  }, [location.pathname])

  // Prevent browser from restoring old scroll positions across route changes
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual'
    }
  }, [])

  useEffect(() => {
    if (!location.hash) {
      ScrollTrigger.clearScrollMemory?.()
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
      document.documentElement.scrollTop = 0
      document.body.scrollTop = 0

      // Re-assert on next animation frame to guarantee zero offset after DOM/Suspense commit
      const raf = requestAnimationFrame(() => {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
        document.documentElement.scrollTop = 0
        document.body.scrollTop = 0
      })
      return () => cancelAnimationFrame(raf)
    }

    const id = decodeURIComponent(location.hash.slice(1))
    let attempts = 0
    let timer

    const tryScrollToAnchor = () => {
      const el = document.getElementById(id)
      if (el) {
        if (!el.classList.contains('modal')) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      } else if (attempts < 8) {
        attempts++
        timer = setTimeout(tryScrollToAnchor, 100)
      }
    }

    tryScrollToAnchor()
    return () => clearTimeout(timer)
  }, [location.pathname, location.hash])

  return (
    <>
      <Loader />
      <ApiLoadingSpinner />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route
            path="/"
            element={
              <>
                <Navbar />
                <main id="main-home">
                  <TerrainErosionCarve className="lb-home-terrain-bg" />
                  <Home />
                </main>
                <Footer />
              </>
            }
          />
          <Route path="/inn-test" element={<Navigate to="/proyectos/inn" replace />} />
          <Route path="/proyectos" element={<ProyectosRedirect />} />
          <Route path="/proyectos/:slug" element={<ProyectoDetalle />} />
          <Route path="/proyectos/:slug/planta/:plantaId" element={<ProyectoDetalle />} />
          <Route path="/brokers" element={<Brokers />} />
          <Route path="/invest" element={<Invest />} />
          <Route path="/inversionistas" element={<Navigate to="/invest" replace />} />
          <Route path="/cotizador" element={<CotizadorGeneral />} />
          <Route path="/cotizador/proyecto/:proyectoSlug/planta/:plantaId" element={<CotizadorGeneral />} />
          <Route path="/cotizador/proyecto/:proyectoSlug" element={<CotizadorGeneral />} />
          <Route path="/login" element={<Login />} />
          <Route path="/perfil" element={<Perfil />} />
          {/* Static Pages - Canonical routes */}
          <Route path="/nosotros" element={<Nosotros />} />
          <Route path="/quienes-somos" element={<Navigate to="/nosotros" replace />} />
          <Route path="/informacion-de-la-empresa" element={<Navigate to="/nosotros" replace />} />
          <Route path="/proceso-reserva-en-linea" element={<StaticPage slug="proceso-reserva-en-linea" />} />
          <Route path="/bases-legales" element={<StaticPage slug="bases-legales" />} />
          <Route path="/trabaja-en-leben" element={<StaticPage slug="trabaja-en-leben" />} />
          <Route path="/trabaja-con-nosotros" element={<Navigate to="/trabaja-en-leben" replace />} />
          {/* Cookies */}
          <Route path="/cookies" element={<CookiesPage />} />
          <Route path="/politica-de-cookies" element={<Navigate to="/cookies" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <CookieConsentModal />
      <CookieSettingsTrigger />
      <AnnouncementModal />
      <CmsSectionModals />
      {isDev && (
        <button
          type="button"
          className="btn btn-dark btn-sm rounded-pill shadow-sm opacity-75 position-fixed bottom-0 start-0 m-2"
          style={{ zIndex: 1040 }}
          title="Limpiar caché API (Ctrl+Shift+K)"
          onClick={() => {
            clearApiCache()
            window.location.reload()
          }}
        >
          Borrar caché
        </button>
      )}
    </>
  )
}
