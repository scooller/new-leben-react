import { useDispatch } from 'react-redux'
import { Cookie, Sliders } from 'lucide-react'
import Navbar from '../components/layout/Navbar.jsx'
import Footer from '../components/layout/Footer.jsx'
import { openCookieSettings } from '../store/slices/cookieSlice.js'
import { useSeo } from '../hooks/useSeo.js'
import { usePageState } from '../hooks/usePageAssets.js'
import { resolveApiUrl } from '../lib/apiFetch.js'
import HeroShell from '../components/sections/HeroShell.jsx'

export default function CookiesPage() {
  const { page: apiPage } = usePageState('cookies')
  const dispatch = useDispatch()
  const heroTitle = apiPage?.title || ''
  const heroSubtitle = apiPage?.subtitle || ''
  const heroBadge = apiPage?.badge || ''
  const heroImage = apiPage?.hero?.image_url ? resolveApiUrl(apiPage.hero.image_url) : undefined
  const heroMobileImage = apiPage?.hero?.mobile_image_url ? resolveApiUrl(apiPage.hero.mobile_image_url) : undefined
  const heroVideo = apiPage?.hero?.video_url ? resolveApiUrl(apiPage.hero.video_url) : undefined
  const activeSections = Array.isArray(apiPage?.sections)
    ? apiPage.sections.filter((s) => s.is_active !== false && s.type !== 'modal')
    : []

  useSeo({
    title: apiPage?.seo?.title || apiPage?.title || 'Política de Cookies | Inmobiliaria Leben',
    description: apiPage?.seo?.description || apiPage?.subtitle || undefined,
    canonical: '/cookies',
    noindex: true,
  })

  return (
    <>
      <Navbar />
      <main className="lb-static-page lb-cookies-page">
        {/* Hero Section */}
        <HeroShell
          className="text-white py-5 d-flex align-items-center bg-dark"
          style={{ minHeight: '300px' }}
          video={heroVideo}
          image={heroImage}
          mobileImage={heroMobileImage}
          overlayClassName="bg-black bg-opacity-75"
        >
          {(heroBadge || heroTitle || heroSubtitle) && (
            <div className="container py-4 position-relative z-1">
              <div className="row">
                <div className="col-lg-9">
                  {heroBadge && (
                    <span
                      className="badge bg-danger text-uppercase px-3 py-2 mb-3 rounded-pill"
                      style={{ letterSpacing: '1px' }}
                    >
                      {heroBadge}
                    </span>
                  )}
                  {heroTitle && <h1 className="display-5 fw-bold mb-2 text-white">{heroTitle}</h1>}
                  {heroSubtitle && (
                    <p className="lead text-light opacity-75 mb-0">{heroSubtitle}</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </HeroShell>

        {/* Main Content */}
        <section className="container py-3 py-md-5 my-2 my-md-3">
          <div className="row justify-content-center">
            <div className="col-lg-10">
              {/* Interactive Quick Config Card */}
              <div className="card border-0 shadow-sm rounded-4 p-3 p-md-5 mb-3 mb-md-5 bg-white border-start border-4 border-danger">
                <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-4">
                  <div className="d-flex align-items-start gap-3">
                    <Sliders size={36} className="text-danger flex-shrink-0 mt-1" />
                    <div>
                      <h2 className="h4 fw-bold mb-1 text-dark">Configurador de Preferencias</h2>
                      <p className="text-secondary small mb-0">
                        Puedes revisar o modificar en tiempo real qué cookies permites en tu navegador.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-danger btn-lg px-4 d-inline-flex align-items-center justify-content-center gap-2 shadow-sm text-nowrap"
                    onClick={() => dispatch(openCookieSettings())}
                  >
                    <Cookie size={18} />
                    Gestionar Cookies
                  </button>
                </div>
              </div>

              {/* Dynamic CMS Sections */}
              {activeSections.map((sec) => {
                if (!sec.title && !sec.subtitle && !sec.content) return null
                return (
                  <div key={sec.key} className="mb-4 mb-md-5 pb-2">
                    {sec.title && <h2 className="h4 fw-bold mb-3 text-dark border-bottom pb-2">{sec.title}</h2>}
                    {sec.subtitle && <p className="text-muted mb-3">{sec.subtitle}</p>}
                    {sec.content && (
                      <div className="fs-6 lh-lg text-secondary lb-wysiwyg-content" dangerouslySetInnerHTML={{ __html: sec.content }} />
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
