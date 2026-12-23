import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { FileText, Download, Building2, ShieldCheck, CheckCircle2, MapPin } from 'lucide-react'
import Navbar from '../components/layout/Navbar.jsx'
import Footer from '../components/layout/Footer.jsx'
import NotFound from './NotFound.jsx'
import TrabajaForm from '../components/TrabajaForm.jsx'
import { staticPages, slugAliases } from '../data/staticPages.js'
import { useSeo } from '../hooks/useSeo.js'
import { usePageAssets, readCachedPage, writeCachedPage } from '../hooks/usePageAssets.js'
import { apiFetch, resolveApiUrl } from '../lib/apiFetch.js'
import HeroShell from '../components/sections/HeroShell.jsx'

export default function StaticPage({ slug: propSlug }) {
  const { slug: routeSlug } = useParams()
  const rawSlug = propSlug || routeSlug
  const resolvedSlug = slugAliases[rawSlug] || rawSlug
  const page = staticPages[resolvedSlug]
  const [apiPage, setApiPage] = useState(() => readCachedPage(resolvedSlug))
  usePageAssets(apiPage)

  useEffect(() => {
    setApiPage(readCachedPage(resolvedSlug))
    let isMounted = true
    apiFetch(`/api/v1/pages/${resolvedSlug}`)
      .then(({ data, error }) => {
        if (!error && data && isMounted) {
          writeCachedPage(resolvedSlug, data)
          setApiPage(data)
        }
      })
      .catch(() => {})

    return () => {
      isMounted = false
    }
  }, [resolvedSlug])

  const firstParagraph = page?.paragraphs?.[0] ? page.paragraphs[0].replace(/<[^>]*>?/gm, '') : ''
  const pageTitle = page?.title ? `${page.title}${page.subtitle ? ` — ${page.subtitle}` : ''}` : undefined

  useSeo({
    title: pageTitle,
    description: firstParagraph || page?.subtitle || 'Leben Grupo Inmobiliario',
    canonical: `/${resolvedSlug}`,
    ogImage: page?.heroImage ? (page.heroImage.startsWith('http') ? page.heroImage : `https://ileben.cl${page.heroImage}`) : undefined,
    noindex: resolvedSlug === 'bases-legales',
  })

  if (!page) {
    return <NotFound />
  }

  const isMockup = Boolean(page.mockup ?? page.isMockup)
  const heroTitle = apiPage?.title || page.title
  const heroSubtitle = apiPage?.subtitle || page.subtitle
  const heroBadge = apiPage?.badge || page.badge
  const heroImage = apiPage?.hero?.image_url ? resolveApiUrl(apiPage.hero.image_url) : page.heroImage
  const heroMobileImage = apiPage?.hero?.mobile_image_url ? resolveApiUrl(apiPage.hero.mobile_image_url) : undefined
  const heroVideo = apiPage?.hero?.video_url ? resolveApiUrl(apiPage.hero.video_url) : undefined

  return (
    <>
      <Navbar />
      <main className={`lb-static-page ${isMockup ? 'lb-is-mockup' : ''}`}>
        {/* Hero Section */}
        <HeroShell
          className="text-white py-5 d-flex align-items-center bg-dark"
          style={{ minHeight: '300px' }}
          video={heroVideo}
          image={heroImage}
          mobileImage={heroMobileImage}
          overlayClassName="bg-black bg-opacity-75"
        >
          <div className="container py-4 position-relative z-1">
            <div className="row">
              <div className="col-lg-8">
                {heroBadge && (
                  <span className="badge bg-danger text-uppercase px-3 py-2 mb-3 rounded-pill" style={{ letterSpacing: '1px' }}>
                    {heroBadge}
                  </span>
                )}
                <h1 className="display-5 fw-bold mb-2 text-white">{heroTitle}</h1>
                {heroSubtitle && (
                  <p className="lead text-light opacity-75 mb-0">{heroSubtitle}</p>
                )}
              </div>
            </div>
          </div>
        </HeroShell>

        {/* Main Content */}
        <section className="container py-3 py-md-5 my-2 my-md-3">
          <div className="row justify-content-center">
            <div className="col-lg-10">
              {/* Dynamic WYSIWYG Section Content from Backend */}
              {apiPage?.sections && apiPage.sections.some((s) => s.content && s.is_active !== false) ? (
                <div className="mb-3 mb-md-5">
                  {apiPage.sections.map((sec) =>
                    sec.content && sec.is_active !== false ? (
                      <div key={sec.key} className="fs-6 lh-base text-secondary mb-4 lb-wysiwyg-content" dangerouslySetInnerHTML={{ __html: sec.content }} />
                    ) : null
                  )}
                </div>
              ) : (
                /* Main Paragraphs */
                page.paragraphs && page.paragraphs.length > 0 && (
                  <div className="mb-3 mb-md-5">
                    {page.paragraphs.map((p, idx) => (
                      <p key={idx} className="fs-6 lh-base text-secondary mb-3" dangerouslySetInnerHTML={{ __html: p }}></p>
                    ))}
                  </div>
                )
              )}

              {/* Company Details (Información de la empresa) */}
              {page.companyDetails && (
                <div className="card border-0 shadow-sm rounded-4 p-3 p-md-5 mb-3 mb-md-5 bg-light">
                  <div className="d-flex align-items-center gap-3 mb-4 border-bottom pb-3">
                    <Building2 size={32} className="text-danger flex-shrink-0" />
                    <div>
                      <h2 className="h4 mb-0 fw-bold text-dark">{page.companyDetails.razonSocial}</h2>
                      <span className="text-muted">RUT: {page.companyDetails.rut}</span>
                    </div>
                  </div>

                  <div className="row g-4">
                    <div className="col-md-6">
                      <h3 className="h6 text-muted text-uppercase fw-semibold mb-1">Representante Legal</h3>
                      <p className="fw-medium text-dark mb-0">{page.companyDetails.representanteLegal}</p>
                      <small className="text-muted">RUT: {page.companyDetails.rutRepresentante}</small>
                    </div>

                    <div className="col-md-6">
                      <h3 className="h6 text-muted text-uppercase fw-semibold mb-1">Dirección Corporativa</h3>
                      <p className="fw-medium text-dark mb-0">{page.companyDetails.direccion}</p>
                    </div>

                    <div className="col-12 pt-2">
                      <div className="p-3 bg-white rounded-3 border d-flex align-items-center gap-3">
                        <ShieldCheck size={24} className="text-success flex-shrink-0" />
                        <span className="text-secondary small fw-medium">{page.companyDetails.seguridadDatos}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Steps (Proceso de reserva en línea) */}
              {page.intro && <p className="fw-bold fs-5 text-dark mb-4">{page.intro}</p>}

              {page.steps && (
                <div className="row g-3 mb-5">
                  {page.steps.map((step, idx) => (
                    <div key={idx} className="col-12">
                      <div className="p-4 bg-white border rounded-3 shadow-sm d-flex align-items-start gap-3">
                        <span
                          className="badge bg-danger text-white rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                          style={{ width: '32px', height: '32px', fontSize: '0.9rem' }}
                        >
                          {idx + 1}
                        </span>
                        <p className="mb-0 text-secondary lh-base fs-6">{step}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Callout (Retracto) */}
              {page.callout && (
                <div className="alert alert-warning border-warning-subtle rounded-3 p-4 mb-5 shadow-sm">
                  <div className="d-flex align-items-start gap-3">
                    <CheckCircle2 size={24} className="text-warning flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="h6 fw-bold mb-1">{page.callout.title}</h3>
                      <p className="mb-0 text-dark small lh-base">{page.callout.text}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* PDF Action (Bases legales) */}
              {page.pdfAction && (
                <div className="card border-danger border-opacity-25 bg-danger bg-opacity-10 rounded-4 p-4 p-md-5 my-4">
                  <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-4">
                    <div className="d-flex align-items-center gap-3">
                      <FileText size={40} className="text-danger flex-shrink-0" />
                      <div>
                        <h2 className="h5 fw-bold mb-1 text-dark">Documento Protocolizado</h2>
                        <span className="text-muted small">{page.pdfAction.protocol}</span>
                      </div>
                    </div>
                    <a
                      href={page.pdfAction.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-danger btn-lg d-inline-flex align-items-center justify-content-center gap-2 px-4 shadow-sm"
                    >
                      <Download size={18} />
                      {page.pdfAction.label}
                    </a>
                  </div>
                </div>
              )}

              {/* Highlight Section (Proyectos anteriores) */}
              {page.highlightSection && (
                <div className="mt-5 pt-4 border-top lb-anteriores-section" id="anteriores">
                  <h2 className="h4 fw-bold mb-4 text-dark text-uppercase">{page.highlightSection.title}</h2>
                  <div className="row g-4">
                    {page.highlightSection.items.map((item, idx) => (
                      <div key={idx} className="col-12 lb-anteriores-item">
                        {item.fondo || item.logo ? (
                          <div className="row align-items-center gy-3">
                            <div className="col-12 col-md-5 lb-anteriores-info px-3 px-md-2 py-2 py-md-0">
                              <h4 className="lb-anteriores-building text-uppercase">
                                <strong>{item.building || item.name}</strong>
                              </h4>
                              <p className="lb-anteriores-addr">
                                {item.building ? item.name : ''}
                                {item.building && item.comuna ? <br /> : ''}
                                {item.comuna}
                              </p>
                            </div>
                            <div className="col-12 col-md-7 lb-anteriores-media-col">
                              {item.logo && (
                                <div
                                  className="lb-anteriores-logo"
                                  style={{ backgroundImage: `url(${item.logo})` }}
                                  role="img"
                                  aria-label={item.building || item.name}
                                />
                              )}
                              {item.fondo && (
                                <div
                                  className="lb-anteriores-fondo"
                                  style={{ backgroundImage: `url(${item.fondo})` }}
                                  role="img"
                                  aria-label={`Perspectiva ${item.building || item.name}`}
                                />
                              )}
                            </div>
                          </div>
                        ) : (
                          <div className="p-3 bg-light rounded-3 border-0 d-flex align-items-center gap-2">
                            <MapPin size={16} className="text-danger flex-shrink-0" />
                            <div>
                              <div className="small fw-semibold text-dark">{item.name}</div>
                              <small className="text-muted">{item.comuna}</small>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Formulario Trabaja con Nosotros */}
              {(page.hasJobForm || resolvedSlug === 'trabaja-en-leben') && (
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
