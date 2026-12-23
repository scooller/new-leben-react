import { useState, useEffect, useMemo, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Building2, LayoutGrid, Users, MapPin, Mail, Clock, ChevronLeft, ChevronRight } from 'lucide-react'
import Navbar from '../components/layout/Navbar.jsx'
import Footer from '../components/layout/Footer.jsx'
import HeroShell from '../components/sections/HeroShell.jsx'
import SplitTitle from '../components/SplitTitle.jsx'
import ScrollAnim from '../components/ScrollAnim.jsx'
import CountUp from '../components/common/CountUp.jsx'
import { WhatsAppIcon } from '../components/icons/whatsapp.jsx'
import { footerContent } from '../data/content.js'
import { useSeo } from '../hooks/useSeo.js'
import { usePageAssets, readCachedPage, writeCachedPage } from '../hooks/usePageAssets.js'
import { apiFetch, resolveApiUrl } from '../lib/apiFetch.js'

const DEFAULT_HERO_TITLE = '17 años creando espacios donde lo cotidiano se vuelve extraordinario'
const DEFAULT_HERO_IMAGE = '/images/home/hero-institucional.jpg'
const DEFAULT_HISTORIA_IMAGE = '/images/inn/planta/Living-Comedor-2.jpg'
const DEFAULT_HISTORIA_HTML = [
  'Leben es un grupo inmobiliario que desarrolla proyectos residenciales con un modelo integrado de diseño y construcción.',
  'Nos caracteriza poner al cliente siempre en el centro de todas nuestras decisiones, desarrollando proyectos con alto estándar de calidad y una atención personalizada.',
  'Nuestra propuesta de valor se basa en acompañar a cada cliente desde la cotización hasta la postventa, con transparencia y respaldo institucional.',
].map((p) => `<p>${p}</p>`).join('')

const DEFAULT_STATS = [
  { eyebrow: '29', title: 'Proyectos inmobiliarios', footnote: 'building' },
  { eyebrow: '2622', title: 'Deptos entregados', footnote: 'grid' },
  { eyebrow: '+318', title: 'Colaboradores activos', footnote: 'users' },
]

// ponytail: official timeline fallback from user reference until DB seeder/Curator populates dev/prod
const DEFAULT_TIMELINE = [
  { eyebrow: '2025', title: 'Edificio Nórdico', footnote: 'Puerto Varas' },
  { eyebrow: '2025', title: 'Edificio Baum', footnote: 'La Florida' },
  { eyebrow: '2022', title: 'Edificio Bold', footnote: 'Valdivia' },
  { eyebrow: '2022', title: 'Edificio Living Town', footnote: 'Santiago Centro' },
  { eyebrow: '2022', title: 'Edificio Capitanes', footnote: 'Providencia' },
  { eyebrow: '2021', title: 'Edificio Inn', footnote: 'Puerto Varas', url: '/proyectos/inn' },
  { eyebrow: '2021', title: 'Edificio Indigo', footnote: 'Puerto Varas', image_url: 'https://ileben.cl/wp-content/uploads/2025/10/INDIGO-PERS.jpg' },
  { eyebrow: '2020', title: 'Edificio Suecia', footnote: 'Providencia', image_url: 'https://ileben.cl/wp-content/uploads/2025/10/SUECIA-PERS.jpg' },
  { eyebrow: '2020', title: 'Edificio Own', footnote: 'Ñuñoa', image_url: 'https://ileben.cl/wp-content/uploads/2025/10/OWN-PERS.jpg' },
  { eyebrow: '2020', title: 'Edificio Indi', footnote: 'Independencia', image_url: 'https://ileben.cl/wp-content/uploads/2025/10/INDI-PERS.jpg' },
  { eyebrow: '2020', title: 'Edificio Okinawa', footnote: 'La Florida', image_url: 'https://ileben.cl/wp-content/uploads/2025/10/OKINAWA-PERS.jpg' },
  { eyebrow: '2020', title: 'Edificio Mood', footnote: 'La Florida', image_url: 'https://ileben.cl/wp-content/uploads/2025/10/MOOD-PERS.jpg' },
  { eyebrow: '2019', title: 'Edificio Santo', footnote: 'Santiago Centro', image_url: 'https://ileben.cl/wp-content/uploads/2025/10/SANTO-PERS.jpg' },
  { eyebrow: '2019', title: 'Edificio Argomedo', footnote: 'Santiago Centro', image_url: 'https://ileben.cl/wp-content/uploads/2025/10/ARGOMEDO-PERS.jpg' },
  { eyebrow: '2019', title: 'Edificio San Diego', footnote: 'Multifamily' },
  { eyebrow: '2019', title: 'Edificio Matte', footnote: 'Providencia', image_url: 'https://ileben.cl/wp-content/uploads/2025/10/MATTE-PERS.jpg' },
  { eyebrow: '2018', title: 'Edificio Nómada', footnote: 'Puerto Varas', image_url: 'https://ileben.cl/wp-content/uploads/2025/10/NOMADA-PERS.jpg' },
  { eyebrow: '2018', title: 'Edificio Tocornal', footnote: 'Multifamily' },
  { eyebrow: '2014/2017', title: 'Edificio Open Concept', footnote: 'La Dehesa', image_url: 'https://ileben.cl/wp-content/uploads/2025/10/OPEN_CONCEPT-PERS.jpg' },
  { eyebrow: '2014/2017', title: 'Edificio Del Este', footnote: 'Vitacura', image_url: 'https://ileben.cl/wp-content/uploads/2021/03/2018-01-12-2255ILP5781.jpg' },
  { eyebrow: '2014/2017', title: 'Edificio Choice', footnote: 'Las Condes', image_url: 'https://ileben.cl/wp-content/uploads/2021/03/2018-12-27-4808JZF6175.jpg' },
  { eyebrow: '2014/2017', title: 'Edificio Bloom', footnote: 'Providencia', image_url: 'https://ileben.cl/wp-content/uploads/2021/03/2017-10-05-332RDZ2647.jpg' },
  { eyebrow: '2014/2017', title: 'Edificio Reflex', footnote: 'Providencia', image_url: 'https://ileben.cl/wp-content/uploads/2021/03/2019-05-03-6934FQK2888.jpg' },
  { eyebrow: '2014/2017', title: 'Edificio Jazz Life', footnote: 'La Dehesa' },
  { eyebrow: '2014/2017', title: 'Edificio Zone', footnote: 'Estación Central' },
  { eyebrow: '2014/2017', title: 'Edificio Parque La Huasa', footnote: 'La Dehesa' },
  { eyebrow: '2013', title: 'Terrados de Santa Teresa', footnote: 'Creación Constructora AP', image_url: 'https://ileben.cl/wp-content/uploads/2021/03/2017-09-28-7945POL3316.jpg' },
  { eyebrow: '2010/2011', title: 'Edificio Neo Atrium', footnote: '', image_url: 'https://ileben.cl/wp-content/uploads/2021/03/2017-09-28-6556VPX5814.jpg' },
  { eyebrow: '2010/2011', title: 'Edificio Diseño Tres', footnote: '', image_url: 'https://ileben.cl/wp-content/uploads/2021/03/2017-09-28-6310HL3812.jpg' },
  { eyebrow: '2009', title: 'Inicio Leben Grupo Inmobiliario', footnote: '' },
]

const STAT_ICONS = {
  building: Building2,
  grid: LayoutGrid,
  users: Users,
}

const isExternal = (url) => /^https?:\/\//i.test(String(url || '').trim())

function groupByYear(items) {
  const map = new Map()
  for (const item of items) {
    const year = String(item?.eyebrow || item?.year || '').trim() || 'Otros'
    if (!map.has(year)) map.set(year, [])
    map.get(year).push({
      title: item?.title || item?.name || '',
      comuna: item?.footnote || item?.comuna || '',
      image: item?.image_url ? resolveApiUrl(item.image_url) : (item?.fondo || null),
      url: String(item?.url || '').trim() || null,
    })
  }
  return Array.from(map.entries())
    .map(([year, projects]) => ({ year, projects }))
    .sort((a, b) => {
      const yr = (s) => Number(s.match(/\d{4}/g)?.pop() || 0)
      return yr(b.year) - yr(a.year)
    })
}

export default function Nosotros() {
  const [apiPage, setApiPage] = useState(() => readCachedPage('nosotros'))
  const [siteConfig, setSiteConfig] = useState(null)
  const [selectedYear, setSelectedYear] = useState(null)
  const [mobileSlide, setMobileSlide] = useState(0)
  const touchStartX = useRef(null)

  usePageAssets(apiPage)

  useEffect(() => {
    let mounted = true
    Promise.allSettled([
      apiFetch('/api/v1/pages/nosotros'),
      apiFetch('/api/v1/site-config'),
    ]).then(([pageRes, configRes]) => {
      if (!mounted) return
      if (pageRes.status === 'fulfilled' && !pageRes.value?.error && pageRes.value?.data) {
        writeCachedPage('nosotros', pageRes.value.data)
        setApiPage(pageRes.value.data)
      }
      if (configRes.status === 'fulfilled' && !configRes.value?.error && configRes.value?.data) {
        setSiteConfig(configRes.value.data)
      }
    })
    return () => { mounted = false }
  }, [])

  const sectionsByKey = useMemo(() => {
    const list = Array.isArray(apiPage?.sections) ? apiPage.sections : []
    return Object.fromEntries(list.filter((s) => s.is_active !== false).map((s) => [s.key, s]))
  }, [apiPage])

  const historia = sectionsByKey.historia
  const statsSection = sectionsByKey.stats
  const proyectosSection = sectionsByKey.proyectos_entregados
  const quienesSection = sectionsByKey.quienes_somos
  const contactoSection = sectionsByKey.contacto

  const heroTitle = apiPage?.hero?.title || apiPage?.title || DEFAULT_HERO_TITLE
  const heroImage = apiPage?.hero?.image_url ? resolveApiUrl(apiPage.hero.image_url) : DEFAULT_HERO_IMAGE
  const heroMobileImage = apiPage?.hero?.mobile_image_url ? resolveApiUrl(apiPage.hero.mobile_image_url) : undefined
  const heroVideo = apiPage?.hero?.video_url ? resolveApiUrl(apiPage.hero.video_url) : undefined

  const historiaHtml = historia?.content || DEFAULT_HISTORIA_HTML
  const historiaImage = historia?.data?.image_url ? resolveApiUrl(historia.data.image_url) : DEFAULT_HISTORIA_IMAGE
  const stats = Array.isArray(statsSection?.data?.items) && statsSection.data.items.length > 0
    ? statsSection.data.items
    : DEFAULT_STATS

  const timelineGroups = useMemo(() => {
    const apiItems = Array.isArray(proyectosSection?.data?.items) ? proyectosSection.data.items : []
    const hasYears = apiItems.some((item) => String(item?.eyebrow || item?.year || '').trim() !== '')
    return groupByYear(hasYears ? apiItems : DEFAULT_TIMELINE)
  }, [proyectosSection])

  const activeYear = useMemo(() => {
    if (selectedYear && timelineGroups.some((g) => g.year === selectedYear)) return selectedYear
    return timelineGroups[0]?.year || ''
  }, [selectedYear, timelineGroups])

  const activeProjects = useMemo(
    () => timelineGroups.find((g) => g.year === activeYear)?.projects || [],
    [timelineGroups, activeYear]
  )

  const slideCount = activeProjects.length
  const currentSlide = slideCount > 0 ? mobileSlide % slideCount : 0
  const goToSlide = (idx) => {
    if (slideCount <= 1) return
    setMobileSlide((idx + slideCount) % slideCount)
  }

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0]?.clientX ?? null
  }

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null || slideCount <= 1) return
    const delta = (e.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current
    touchStartX.current = null
    if (Math.abs(delta) > 40) goToSlide(currentSlide + (delta < 0 ? 1 : -1))
  }

  const renderProjectCard = (project) => {
    const cardInner = (
      <>
        <div className="mb-2">
          <h3 className="h6 fw-bold text-uppercase mb-0 text-dark">{project.title}</h3>
          {project.comuna && <p className="small text-secondary mb-0">{project.comuna}</p>}
        </div>
        <div className="lb-nosotros-project-img rounded-3 overflow-hidden bg-white border d-flex align-items-center justify-content-center">
          {project.image ? (
            <img
              src={project.image}
              alt={project.title}
              className="w-100 h-100 object-fit-cover"
              loading="lazy"
              decoding="async"
            />
          ) : (
            <Building2 size={40} strokeWidth={1.25} className="text-secondary opacity-50" aria-hidden="true" />
          )}
        </div>
      </>
    )

    if (!project.url) return <div className="h-100">{cardInner}</div>
    return isExternal(project.url) ? (
      <a href={project.url} target="_blank" rel="noopener noreferrer" className="text-decoration-none d-block h-100">
        {cardInner}
      </a>
    ) : (
      <Link to={project.url} className="text-decoration-none d-block h-100">
        {cardInner}
      </Link>
    )
  }

  const quienesImage = quienesSection?.data?.image_url ? resolveApiUrl(quienesSection.data.image_url) : undefined
  const quienesVideo = quienesSection?.data?.video_url ? resolveApiUrl(quienesSection.data.video_url) : undefined

  const company = siteConfig?.company
  const street = company?.address?.street?.trim() || footerContent.address.street.trim()
  const city = company?.address?.city?.trim() || footerContent.address.city.trim()
  const email = company?.email || siteConfig?.contact?.email || footerContent.email
  const phone = company?.phone || siteConfig?.contact?.phone || footerContent.phone
  const waDigits = String(phone).replace(/\D/g, '')
  const scheduleLines = Array.isArray(company?.schedule) && company.schedule.length > 0
    ? company.schedule
    : footerContent.schedule
  const fullAddress = `${street}, ${city}`
  const mapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`
  const mapEmbedUrl = contactoSection?.data?.map_embed_url
    || `https://maps.google.com/maps?q=${encodeURIComponent(fullAddress)}&t=&z=16&ie=UTF8&iwloc=&output=embed`

  useSeo({
    title: apiPage?.seo?.title || 'Nosotros',
    description: apiPage?.seo?.description || '17 años creando espacios residenciales en el sur de Chile y Santiago. Conoce nuestra trayectoria, respaldo y 29 proyectos inmobiliarios.',
    canonical: '/nosotros',
    ogImage: apiPage?.seo?.og_image ? resolveApiUrl(apiPage.seo.og_image) : undefined,
  })

  return (
    <>
      <Navbar />
      <main className="lb-nosotros-page">
        {/* Hero */}
        <HeroShell
          className="lb-hero d-flex flex-column align-items-center justify-content-end bg-dark"
          video={heroVideo}
          image={heroImage}
          mobileImage={heroMobileImage}
          overlayClassName="lb-hero-overlay"
          parallax
        >
          <div className="container position-relative z-1 text-center pb-4 pb-md-5">
            <SplitTitle as="h1" className="lb-hero-title text-uppercase mx-auto mb-0" text={heroTitle} stagger={0.06} />
          </div>
        </HeroShell>

        {/* Una empresa con respaldo */}
        <section className="container py-5 my-md-4">
          <div className="row g-4 g-lg-5 align-items-center">
            <ScrollAnim as="div" className="col-lg-6" animation="fade-right">
              <div className="d-flex flex-wrap align-items-center gap-3 mb-4">
                <h2 className="h4 fw-semibold text-uppercase tracking-wider mb-0">
                  {historia?.title || 'Una empresa con respaldo'}
                </h2>
              </div>
              <div
                className="text-secondary lh-lg lb-nosotros-copy"
                dangerouslySetInnerHTML={{ __html: historiaHtml }}
              />
            </ScrollAnim>

            <ScrollAnim as="div" className="col-lg-6" animation="fade-left">
              <div className="ratio ratio-4x3 rounded-4 overflow-hidden shadow-sm bg-light">
                <img
                  src={historiaImage}
                  alt={historia?.title || 'Leben Grupo Inmobiliario'}
                  className="w-100 h-100 object-fit-cover"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </ScrollAnim>
          </div>

          {/* KPIs */}
          <ScrollAnim as="div" className="row g-2 g-sm-4 mx-auto w-md-50 justify-content-center align-items-stretch text-center mt-4 mt-md-5 pt-3" animation="fade-up">
            {stats.map((stat, idx) => {
              const footnoteKey = String(stat?.footnote || '').trim()
              const iconImg = !footnoteKey && stat?.image_url ? resolveApiUrl(stat.image_url) : null
              const Icon = STAT_ICONS[footnoteKey] || Building2
              return (
                <div key={`${stat?.title}-${idx}`} className={`col-4 d-flex align-items-end justify-content-center px-1 px-sm-3 ${idx > 0 ? 'lb-nosotros-kpi--divider' : ''}`.trim()}>
                  <div className="d-inline-flex flex-column flex-sm-row align-items-md-end align-items-center gap-1 gap-sm-3">
                    {iconImg ? (
                      <img src={iconImg} alt="" width="50" height="50" className="object-fit-contain flex-shrink-0" loading="lazy" decoding="async" aria-hidden="true" />
                    ) : (
                      <Icon size={45} strokeWidth={1.5} className="text-secondary flex-shrink-0" aria-hidden="true" />
                    )}
                    <div className="text-center text-sm-start">
                      <div className="fs-3 fw-bold text-danger lh-1 mb-1">
                        <CountUp value={stat?.eyebrow || stat?.value} delay={idx * 0.12} />
                      </div>
                      <div className="small text-uppercase text-dark fw-semibold lh-sm lb-nosotros-kpi__label">
                        {stat?.title || stat?.label}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </ScrollAnim>
        </section>

        {/* Nuestros proyectos — Timeline por año */}
        <section className="container my-4 my-md-5">
          <div className="bg-light rounded-4 p-4 p-md-5 lb-shadow-down">
            <h2 className="h3 fw-light text-uppercase tracking-wider mb-4 mb-md-5">
              {proyectosSection?.title || 'Nuestros proyectos'}
            </h2>

            <div className="row g-4">
              {/* Rail de años */}
              <div className="col-12 col-md-3 col-lg-2">
                <div className="lb-nosotros-timeline d-flex d-md-flex flex-md-column gap-3 gap-md-0 overflow-x-auto pb-2 pb-md-0" role="tablist" aria-label="Años de proyectos">
                  {timelineGroups.map((group) => {
                    const isActive = group.year === activeYear
                    return (
                      <button
                        key={group.year}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        className={`btn btn-link text-decoration-none lb-nosotros-timeline__item d-flex align-items-center gap-2 gap-md-3 px-2 px-md-0 py-md-3 flex-shrink-0 ${isActive ? 'active' : ''}`}
                        onClick={() => {
                          setSelectedYear(group.year)
                          setMobileSlide(0)
                        }}
                      >
                        <span className="lb-nosotros-timeline__dot rounded-circle flex-shrink-0" aria-hidden="true" />
                        <span className={`text-nowrap ${isActive ? 'fw-bold text-dark' : 'text-secondary'}`}>
                          {group.year}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Tarjetas de proyectos del año activo */}
              <div className="col-12 col-md-9 col-lg-10" role="tabpanel">
                {/* Mobile: Bootstrap Carousel controlado por estado (evita bug dispose/ride de BS5) */}
                <div
                  id="nosotrosProjectsCarousel"
                  className="carousel carousel-dark slide d-sm-none"
                  onTouchStart={handleTouchStart}
                  onTouchEnd={handleTouchEnd}
                >
                  <div className="carousel-inner">
                    {activeProjects.map((project, idx) => (
                      <div
                        className={`carousel-item ${idx === currentSlide ? 'active' : ''}`}
                        key={`${activeYear}-m-${project.title}-${idx}`}
                      >
                        {renderProjectCard(project)}
                      </div>
                    ))}
                  </div>
                  {slideCount > 1 && (
                    <>
                      <button
                        className="carousel-control-prev z-2 lb-nosotros-carousel-arrow"
                        type="button"
                        onClick={() => goToSlide(currentSlide - 1)}
                        aria-label="Anterior"
                      >
                        <ChevronLeft size={32} aria-hidden="true" />
                      </button>
                      <button
                        className="carousel-control-next z-2 lb-nosotros-carousel-arrow"
                        type="button"
                        onClick={() => goToSlide(currentSlide + 1)}
                        aria-label="Siguiente"
                      >
                        <ChevronRight size={32} aria-hidden="true" />
                      </button>
                      <div className="carousel-indicators lb-nosotros-carousel-indicators">
                        {activeProjects.map((project, idx) => (
                          <button
                            key={`${activeYear}-dot-${idx}`}
                            type="button"
                            className={idx === currentSlide ? 'active' : undefined}
                            aria-current={idx === currentSlide ? 'true' : undefined}
                            aria-label={project.title}
                            onClick={() => goToSlide(idx)}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>

                {/* Tablet/Desktop: grilla */}
                <div className="row row-cols-sm-2 row-cols-lg-3 g-4 d-none d-sm-flex">
                  {activeProjects.map((project, idx) => (
                    <div className="col" key={`${activeYear}-${project.title}-${idx}`}>
                      {renderProjectCard(project)}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ¿Quiénes somos? */}
        <HeroShell
          parallax
          cacheKey="nosotros-quienes"
          className="d-flex align-items-center justify-content-center bg-dark my-5"
          style={{ minHeight: 'clamp(18rem, 34vw, 28rem)' }}
          video={quienesVideo}
          image={quienesImage}
          overlayClassName="bg-black bg-opacity-25"
          aria-label={quienesSection?.title || '¿Quiénes somos?'}
        >
          <div className="container position-relative z-1 text-center py-5">
            <SplitTitle
              as="h2"
              className="display-6 fw-normal text-white mb-0"
              text={quienesSection?.title || '¿Quiénes somos?'}
            />
          </div>
        </HeroShell>

        {/* Ubicación y contacto */}
        <section className="container my-5 pb-4">
          <div className="bg-light p-4 p-md-5 lb-shadow-down">
            <h2 className="h3 fw-light text-uppercase tracking-wider mb-4 mb-md-5">
              {contactoSection?.title || 'Ubicación y contacto'}
            </h2>

            <div className="row g-4 align-items-center">
              <div className="col-lg-5">
                <ul className="list-unstyled d-flex flex-column gap-4 mb-0">
                  <li>
                    <a href={mapsSearchUrl} target="_blank" rel="noopener noreferrer" className="d-flex align-items-start gap-3 text-decoration-none text-dark">
                      <MapPin size={20} className="text-dark flex-shrink-0 mt-1" aria-hidden="true" />
                      <span>
                        <span className="d-block fw-medium">{street}</span>
                        <span className="d-block text-secondary">{city}</span>
                      </span>
                    </a>
                  </li>
                  <li>
                    <a href={`mailto:${email}`} className="d-flex align-items-center gap-3 text-decoration-none text-dark">
                      <Mail size={20} className="text-dark flex-shrink-0" aria-hidden="true" />
                      <span className="fw-medium">{email}</span>
                    </a>
                  </li>
                  {waDigits && (
                    <li>
                      <a href={`https://wa.me/${waDigits}`} target="_blank" rel="noopener noreferrer" className="d-flex align-items-center gap-3 text-decoration-none text-dark">
                        <WhatsAppIcon size={20} className="text-dark flex-shrink-0 d-inline-flex" />
                        <span className="fw-medium">{phone}</span>
                      </a>
                    </li>
                  )}
                  <li className="d-flex align-items-start gap-3 text-dark">
                    <Clock size={20} className="text-dark flex-shrink-0 mt-1" aria-hidden="true" />
                    <div>
                      <span className="d-block fw-medium">Horarios:</span>
                      <span className="d-block text-secondary">
                        {scheduleLines.join(' ')}
                      </span>
                    </div>
                  </li>
                </ul>
              </div>

              <div className="col-lg-7">
                <div className="ratio ratio-16x9 overflow-hidden shadow-sm bg-white">
                  <iframe
                    src={mapEmbedUrl}
                    title={`Mapa ${fullAddress}`}
                    className="border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
