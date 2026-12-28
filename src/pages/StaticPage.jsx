import { useParams } from 'react-router-dom'
import Navbar from '../components/layout/Navbar.jsx'
import Footer from '../components/layout/Footer.jsx'
import NotFound from './NotFound.jsx'
import TrabajaForm from '../components/TrabajaForm.jsx'
import { slugAliases } from '../data/staticPages.js'
import { useSeo } from '../hooks/useSeo.js'
import { usePageState } from '../hooks/usePageAssets.js'
import { resolveApiUrl } from '../lib/apiFetch.js'
import HeroShell from '../components/sections/HeroShell.jsx'

export default function StaticPage({ slug: propSlug }) {
  const { slug: routeSlug } = useParams()
  const rawSlug = propSlug || routeSlug
  const resolvedSlug = slugAliases[rawSlug] || rawSlug
  const { page: apiPage, loading: pageLoading } = usePageState(resolvedSlug)

  useSeo({
    title: apiPage?.seo?.title || apiPage?.title || undefined,
    description: apiPage?.seo?.description || apiPage?.subtitle || undefined,
    canonical: `/${resolvedSlug}`,
    ogImage: apiPage?.seo?.og_image ? resolveApiUrl(apiPage.seo.og_image) : undefined,
    noindex: resolvedSlug === 'bases-legales',
  })

  if (!pageLoading && !apiPage) {
    return <NotFound />
  }

  const heroTitle = apiPage?.title || ''
  const heroSubtitle = apiPage?.subtitle || ''
  const heroBadge = apiPage?.badge || ''
  const heroImage = apiPage?.hero?.image_url ? resolveApiUrl(apiPage.hero.image_url) : undefined
  const heroMobileImage = apiPage?.hero?.mobile_image_url ? resolveApiUrl(apiPage.hero.mobile_image_url) : undefined
  const heroVideo = apiPage?.hero?.video_url ? resolveApiUrl(apiPage.hero.video_url) : undefined
  const activeSections = Array.isArray(apiPage?.sections)
    ? apiPage.sections.filter((s) => s.is_active !== false && s.type !== 'modal')
    : []

  return (
    <>
      <Navbar />
      <main className="lb-static-page">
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
                <div className="col-lg-8">
                  {heroBadge && (
                    <span className="badge bg-danger text-uppercase px-3 py-2 mb-3 rounded-pill" style={{ letterSpacing: '1px' }}>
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
              {activeSections.length > 0 && (
                <div className="mb-3 mb-md-5">
                  {activeSections.map((sec) => {
                    const ctaText = sec?.data?.cta_text || sec?.data?.button_label || ''
                    const ctaHref = sec?.data?.cta_href || sec?.data?.button_url || ''
                    const items = Array.isArray(sec?.data?.items) ? sec.data.items : []
                    const hasAny = Boolean(sec.title || sec.subtitle || sec.content || ctaText || items.length > 0)
                    if (!hasAny) return null
                    return (
                      <div key={sec.key} className="mb-4">
                        {sec.title && <h2 className="h4 fw-bold text-dark mb-2">{sec.title}</h2>}
                        {sec.subtitle && <p className="text-muted mb-3">{sec.subtitle}</p>}
                        {sec.content && (
                          <div className="fs-6 lh-base text-secondary mb-3 lb-wysiwyg-content" dangerouslySetInnerHTML={{ __html: sec.content }} />
                        )}
                        {items.length > 0 && (
                          <div className="row g-3 mb-3">
                            {items.map((item, idx) => (
                              <div key={idx} className="col-12">
                                <div className="p-3 bg-white border rounded-3 shadow-sm">
                                  {item.title && <h3 className="h6 fw-bold text-dark mb-1">{item.title}</h3>}
                                  {item.description && (
                                    <div className="small text-secondary mb-0" dangerouslySetInnerHTML={{ __html: item.description }} />
                                  )}
                                  {item.footnote && <small className="text-muted d-block mt-1">{item.footnote}</small>}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                        {ctaText && ctaHref && (
                          <a
                            href={ctaHref}
                            target={/^https?:\/\//i.test(ctaHref) ? '_blank' : undefined}
                            rel={/^https?:\/\//i.test(ctaHref) ? 'noopener noreferrer' : undefined}
                            className="btn btn-danger fw-semibold px-4 py-2 rounded-3 shadow-sm"
                          >
                            {ctaText}
                          </a>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}

              {/* Formulario Trabaja con Nosotros */}
              {resolvedSlug === 'trabaja-en-leben' && (
                <div className="mt-5 pt-3">
                  <TrabajaForm />
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
