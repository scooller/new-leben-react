import { useEffect, useMemo, useRef, useState } from 'react'
import { Fancybox } from '@fancyapps/ui'
import { gsap } from 'gsap'
import { useGsapAnimations } from '../hooks/useGsapAnimations.js'
import { brokersData as data } from '../data/brokers.js'
import { apiFetch, CACHE_INVALIDATED_EVENT, resolveApiUrl } from '../lib/apiFetch.js'
import { btnVariantClass, joinCssClasses, sanitizeCssClass } from '../lib/cssClass.js'

// Reusable
import Navbar from '../components/layout/Navbar.jsx'
import Footer from '../components/layout/Footer.jsx'
import ScrollAnim from '../components/ScrollAnim.jsx'
import SplitTitle from '../components/SplitTitle.jsx'
import HeroShell from '../components/sections/HeroShell.jsx'
import CmsSectionRenderer, { getOrderedSections } from '../components/sections/CmsSectionRenderer.jsx'
import ButtonIcon from '../components/common/ButtonIcon.jsx'
import CmsRichContent, { hasCtaShortcode } from '../components/common/CmsRichContent.jsx'
import SectionMedia from '../components/common/SectionMedia.jsx'

// Icons
import { Check, Mail, ChevronRight, ChevronLeft, Phone, Play, ZoomIn } from 'lucide-react'
import Turnstile from '../components/common/Turnstile.jsx'
import { formatPhone, validatePhone, validateEmail } from '../lib/chileUtils.js'
import { useSeo } from '../hooks/useSeo.js'
import { usePageState } from '../hooks/usePageAssets.js'
import { BadgePercentIcon } from '../components/icons/badge-percent.jsx'
import { HomeIcon } from '../components/icons/home.jsx'
import { BellIcon } from '../components/icons/bell.jsx'
import { UserCheckIcon } from '../components/icons/user-check.jsx'
import { AwardIcon } from '../components/icons/award.jsx'
import { PartyPopperIcon } from '../components/icons/party-popper.jsx'

const benefitIcons = {
  percent: BadgePercentIcon,
  building: HomeIcon,
  bell: BellIcon,
  'user-check': UserCheckIcon,
  award: AwardIcon,
  gift: PartyPopperIcon,
}

const cleanHtml = (html) => {
  if (!html || typeof html !== 'string') return null
  return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim() ? html : null
}

export default function Brokers() {
  useGsapAnimations()
  const { page: apiPage } = usePageState('brokers')
  const sectionsByKey = useMemo(() => {
    const list = Array.isArray(apiPage?.sections) ? apiPage.sections : []
    return Object.fromEntries(list.filter((s) => s.is_active !== false).map((s) => [s.key, s]))
  }, [apiPage])
  const orderedSections = useMemo(() => getOrderedSections(apiPage), [apiPage])
  const heroSec = sectionsByKey.hero
  const benefitsSec = sectionsByKey.benefits
  const tiersSec = sectionsByKey.tiers
  const kamSec = sectionsByKey.kam
  const regSec = sectionsByKey.registration
  const eventsSec = sectionsByKey.events
  const alliancesSec = sectionsByKey.alliances

  const heroTitle = heroSec?.title || apiPage?.title || ''
  const heroSubtitle = heroSec?.subtitle || apiPage?.subtitle || ''
  const heroContentHtml = heroSec?.content || ''
  const heroCtaText = heroSec?.data?.cta_text || ''
  const heroCtaHref = heroSec?.data?.cta_href || '#registro'
  const heroCtaIcon = heroSec?.data?.cta_icon || ''
  const heroCtaVariant = btnVariantClass(heroSec?.data?.cta_variant, 'btn-danger')
  const heroSecondaryCtaText = heroSec?.data?.secondary_cta_text || ''
  const heroSecondaryCtaHref = heroSec?.data?.secondary_cta_href || '#registro'
  const heroSecondaryCtaIcon = heroSec?.data?.secondary_cta_icon || ''
  const heroSecondaryCtaVariant = heroSec?.data?.secondary_cta_variant ? btnVariantClass(heroSec.data.secondary_cta_variant, '') : ''

  useSeo({
    title: apiPage?.seo?.title || apiPage?.title || 'Red de Brokers Inmobiliarios | Inmobiliaria Leben',
    description: apiPage?.seo?.description || 'Únete al Círculo de Brokers de Leben y comercializa proyectos de alta gama en el sur de Chile y Santiago con soporte integral y atractivas comisiones.',
    canonical: '/brokers',
  })
  const [portalData, setPortalData] = useState(null)
  const [portalError, setPortalError] = useState(null)
  const [activeEventTab, setActiveEventTab] = useState('')
  const [eventSlideIndex, setEventSlideIndex] = useState(0)
  const [formData, setFormData] = useState({})
  const [categoryIndex, setCategoryIndex] = useState(0)

  useEffect(() => {
    let isMounted = true
    const loadPortal = () => {
      apiFetch('/api/v1/brokers/portal')
        .then(({ data: res, error }) => {
          if (!isMounted) return
          if (error || !res) {
            setPortalData(null)
            setPortalError(error || 'Sin información disponible')
            return
          }
          setPortalData(res)
          setPortalError(null)
        })
        .catch(() => {
          if (isMounted) setPortalError('Sin información disponible')
        })
    }
    loadPortal()
    window.addEventListener(CACHE_INVALIDATED_EVENT, loadPortal)
    return () => {
      isMounted = false
      window.removeEventListener(CACHE_INVALIDATED_EVENT, loadPortal)
    }
  }, [])

  // Alliances strictly from API (no static fallback)
  const alliancesLogos = useMemo(() => {
    if (!Array.isArray(portalData?.alliances)) return []
    return portalData.alliances.map((a) => ({
      name: a.name,
      logo: a.image_url ? resolveApiUrl(a.image_url) : '',
      url: a.url,
    })).filter((a) => a.logo)
  }, [portalData])

  // Events / Galleries strictly from API (no static fallback)
  const { eventTabs, eventGalleries } = useMemo(() => {
    if (!Array.isArray(portalData?.galleries) || portalData.galleries.length === 0) {
      return { eventTabs: [], eventGalleries: {} }
    }
    const tabs = portalData.galleries.map((g) => ({
      id: String(g.year || g.title).toLowerCase().replace(/\s+/g, '-'),
      label: g.title,
    }))
    const galleriesMap = {}
    portalData.galleries.forEach((g) => {
      const tabId = String(g.year || g.title).toLowerCase().replace(/\s+/g, '-')
      galleriesMap[tabId] = (g.items || [])
        .map((item) => {
          const thumb = item.thumbnail_url ? resolveApiUrl(item.thumbnail_url) : (item.image_url ? resolveApiUrl(item.image_url) : '')
          const video = item.video_url ? resolveApiUrl(item.video_url) : ''
          const src = video || (item.image_url ? resolveApiUrl(item.image_url) : '')
          if (!src && !thumb) return null
          return {
            src: src || thumb,
            thumb: thumb || src,
            caption: item.caption || item.title || g.title || '',
            isVideo: Boolean(video),
          }
        })
        .filter(Boolean)
    })
    return { eventTabs: tabs, eventGalleries: galleriesMap }
  }, [portalData])

  const kamItems = useMemo(() => {
    const raw = Array.isArray(kamSec?.data?.items) ? kamSec.data.items : []
    return raw.map((item) => {
      const plainDesc = String(item?.description || '').replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim()
      const emailMatch = plainDesc.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i)
      const url = String(item?.url || '').trim()
      const isMailto = url.toLowerCase().startsWith('mailto:')
      const email = isMailto ? url.slice(7).trim() : (emailMatch ? emailMatch[0] : '')
      const contactUrl = !isMailto && url ? url : ''
      const isWhatsapp = /wa\.me|whatsapp/i.test(contactUrl)
      const extraHtml = emailMatch && plainDesc === emailMatch[0] ? null : cleanHtml(item?.description)
      return {
        eyebrow: item?.eyebrow || '',
        name: item?.title || '',
        role: item?.footnote || '',
        email,
        contactUrl,
        isWhatsapp,
        extraHtml,
      }
    }).filter((k) => k.name || k.role || k.email || k.contactUrl || k.extraHtml)
  }, [kamSec])

  useEffect(() => {
    if (eventTabs.length > 0 && !eventTabs.some((t) => t.id === activeEventTab)) {
      setActiveEventTab(eventTabs[0].id)
      setEventSlideIndex(0)
    }
  }, [eventTabs, activeEventTab])

  const categories = data.tiers.categories || []
  const activeCategory = categories[categoryIndex] || categories[0]

  const activeTabId = activeEventTab || eventTabs[0]?.id || 'eventos'
  const currentEventPhotos = eventGalleries[activeTabId] || []
  const perSlide = 4
  const totalEventSlides = Math.ceil(currentEventPhotos.length / perSlide)

  const handlePrevEvent = () => {
    setEventSlideIndex((prev) => (prev > 0 ? prev - 1 : Math.max(0, totalEventSlides - 1)))
  }

  const handleNextEvent = () => {
    setEventSlideIndex((prev) => (prev < totalEventSlides - 1 ? prev + 1 : 0))
  }

  const handleEventTabChange = (tabId) => {
    setActiveEventTab(tabId)
    setEventSlideIndex(0)
  }

  const openEventFancybox = (e, startIndex) => {
    e.preventDefault()
    Fancybox.show(
      currentEventPhotos.map((p) => ({
        src: p.src,
        thumb: p.thumb,
        caption: p.caption,
      })),
      {
        startIndex,
        Thumbs: { type: 'classic' },
        Toolbar: { display: { left: ['infobar'], middle: [], right: ['slideshow', 'thumbs', 'close'] } },
      }
    )
  }

  const handlePrevCategory = () => {
    setCategoryIndex((prev) => (prev > 0 ? prev - 1 : categories.length - 1))
  }

  const handleNextCategory = () => {
    setCategoryIndex((prev) => (prev < categories.length - 1 ? prev + 1 : 0))
  }

  const regRef = useRef(null)
  const benefitRefs = useRef([])

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo('.lb-brokers-registration__bg img',
        { yPercent: -15 },
        {
          yPercent: 15, ease: 'none',
          scrollTrigger: {
            trigger: regRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1,
          },
        })
    }, regRef)
    return () => ctx.revert()
  }, [])

  const [turnstileToken, setTurnstileToken] = useState(null)
  const [formError, setFormError] = useState('')

  const handleFieldChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (formError) setFormError('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (formData.whatsapp && !validatePhone(formData.whatsapp)) {
      setFormError('Ingresa un teléfono o WhatsApp chileno válido (9 dígitos).')
      window.utmTagLeben?.track('form_error', { form: 'brokers', reason: 'invalid_phone' })
      return
    }

    if (formData.email && !validateEmail(formData.email)) {
      setFormError('Ingresa un correo electrónico válido.')
      window.utmTagLeben?.track('form_error', { form: 'brokers', reason: 'invalid_email' })
      return
    }

    if (!turnstileToken) {
      setFormError('Por favor, completa la verificación de seguridad Turnstile.')
      window.utmTagLeben?.track('form_error', { form: 'brokers', reason: 'missing_turnstile' })
      return
    }

    setFormError('')
    window.utmTagLeben?.track('form_submit', { form: 'brokers' })
    const msg = Object.entries(formData)
      .map(([k, v]) => `${k}: ${v}`)
      .join('\n')
    window.open(`https://wa.me/56991297804?text=${encodeURIComponent(`Hola, quiero postular al Círculo de Brokers Leben:\n\n${msg}`)}`)
  }

  return (
    <>
      <Navbar />
      <main className="lb-brokers">
        {/* ======================= HERO ======================= */}
        <HeroShell
          id="hero"
          parallax
          className={joinCssClasses('lb-brokers-hero container-fluid d-flex align-items-center', sanitizeCssClass(apiPage?.hero?.section_class || heroSec?.data?.section_class))}
          bgClassName={joinCssClasses('object-pos-top', sanitizeCssClass(apiPage?.hero?.image_class || heroSec?.data?.image_class))}
          video={apiPage?.hero?.video_url ? resolveApiUrl(apiPage.hero.video_url) : undefined}
          image={apiPage?.hero?.image_url ? resolveApiUrl(apiPage.hero.image_url) : undefined}
          mobileImage={apiPage?.hero?.mobile_image_url ? resolveApiUrl(apiPage.hero.mobile_image_url) : undefined}
          bgWrapClassName="lb-brokers-hero__bg"
          overlayClassName="lb-brokers-hero__overlay"
        >
          {(heroTitle || heroSubtitle || heroContentHtml || heroCtaText || heroSecondaryCtaText) && (
            <div className="container">
              <ScrollAnim animation="fade-up" className="d-flex flex-column gap-4" style={{ maxWidth: '640px' }}>
                {heroTitle && (
                  <h1
                    className="lb-brokers-hero__title mb-0"
                    dangerouslySetInnerHTML={{ __html: heroTitle }}
                  />
                )}
                {heroSubtitle && <p className="lead text-white text-opacity-75 mb-0">{heroSubtitle}</p>}
                {heroContentHtml && (
                  <CmsRichContent
                    html={heroContentHtml}
                    className="text-white text-opacity-75 mb-0"
                    ctaSlot={(align) => (heroCtaText || heroSecondaryCtaText) ? (
                      <div
                        className={`d-flex flex-column gap-2 my-3 ${
                          align === 'center'
                            ? 'align-items-center'
                            : align === 'right'
                              ? 'align-items-end'
                              : 'align-items-start'
                        }`}
                      >
                        {heroCtaText && (
                          <a href={heroCtaHref} className={`btn ${heroCtaVariant} fw-bold px-4 py-2 rounded-3 shadow d-inline-flex align-items-center justify-content-center gap-2`}>
                            <ButtonIcon name={heroCtaIcon} />
                            <span>{heroCtaText}</span>
                          </a>
                        )}
                        {heroSecondaryCtaText && (
                          <a
                            href={heroSecondaryCtaHref}
                            className={heroSecondaryCtaVariant
                              ? `btn ${heroSecondaryCtaVariant} btn-sm fw-semibold px-3 py-2 rounded-3 d-inline-flex align-items-center gap-2`
                              : 'text-white fw-semibold small text-decoration-none d-inline-flex align-items-center gap-2'}
                          >
                            <ButtonIcon name={heroSecondaryCtaIcon} size={15} />
                            <span>{heroSecondaryCtaText}</span>
                          </a>
                        )}
                      </div>
                    ) : null}
                  />
                )}
                {!hasCtaShortcode(heroContentHtml) && (heroCtaText || heroSecondaryCtaText) && (
                  <div className="d-flex flex-column align-items-start gap-2">
                    {heroCtaText && (
                      <a href={heroCtaHref} className={`btn ${heroCtaVariant} fw-bold px-4 py-2 rounded-3 shadow d-inline-flex align-items-center justify-content-center gap-2`}>
                        <ButtonIcon name={heroCtaIcon} />
                        <span>{heroCtaText}</span>
                      </a>
                    )}
                    {heroSecondaryCtaText && (
                      <a
                        href={heroSecondaryCtaHref}
                        className={heroSecondaryCtaVariant
                          ? `btn ${heroSecondaryCtaVariant} btn-sm fw-semibold px-3 py-2 rounded-3 d-inline-flex align-items-center gap-2`
                          : 'text-white fw-semibold small text-decoration-none d-inline-flex align-items-center gap-2'}
                      >
                        <ButtonIcon name={heroSecondaryCtaIcon} size={15} />
                        <span>{heroSecondaryCtaText}</span>
                      </a>
                    )}
                  </div>
                )}
              </ScrollAnim>
            </div>
          )}
        </HeroShell>

        {orderedSections.map((sec) => {
          if (sec.key === 'benefits') {
            if (!benefitsSec) return null
            return (
          <section key={sec.key} className={joinCssClasses('py-4 py-md-5 bg-white', sanitizeCssClass(sec.data?.section_class))} id="beneficios">
            <div className="container py-lg-4">
              <div className="row align-items-stretch g-5">
                {(benefitsSec.data?.video_url || benefitsSec.data?.image_url || benefitsSec.data?.mobile_image_url) && (
                  <ScrollAnim as="div" animation="fade-right" className="col-lg-5">
                    <div className="lb-split-media rounded-4 shadow-sm">
                      <SectionMedia
                        videoUrl={benefitsSec.data?.video_url ? resolveApiUrl(benefitsSec.data.video_url) : null}
                        imageUrl={benefitsSec.data?.image_url ? resolveApiUrl(benefitsSec.data.image_url) : null}
                        mobileImageUrl={benefitsSec.data?.mobile_image_url ? resolveApiUrl(benefitsSec.data.mobile_image_url) : null}
                        alt={benefitsSec.title || ''}
                        controls={Boolean(benefitsSec.data?.video_controls)}
                        className={joinCssClasses('w-100 d-block', sanitizeCssClass(benefitsSec.data?.image_class))}
                      />
                    </div>
                  </ScrollAnim>
                )}
                <div className={benefitsSec.data?.video_url || benefitsSec.data?.image_url || benefitsSec.data?.mobile_image_url ? 'col-lg-7 align-self-center' : 'col-12'}>
                  <ScrollAnim animation="fade-up">
                    {benefitsSec.eyebrow && <p className="lb-eyebrow">{benefitsSec.eyebrow}</p>}
                    {benefitsSec.title && <SplitTitle as="h2" text={benefitsSec.title} className="lb-brokers-section-title" />}
                    {benefitsSec.content && (
                      <CmsRichContent html={benefitsSec.content} className="text-secondary mt-3" />
                    )}
                  </ScrollAnim>
                  {Array.isArray(benefitsSec.data?.items) && benefitsSec.data.items.length > 0 && (
                    <ScrollAnim animation="fade-up" delay={0.15} stagger={0.08} className="d-flex flex-column gap-3 mt-4">
                      {benefitsSec.data.items.map((item, i) => {
                        const Icon = benefitIcons[item.footnote || item.icon] || AwardIcon
                        const descHtml = cleanHtml(item.description)
                        return (
                          <div
                            key={i}
                            className={`d-flex ${descHtml ? 'align-items-start' : 'align-items-center'} gap-3`}
                            onMouseEnter={() => benefitRefs.current[i]?.startAnimation()}
                            onMouseLeave={() => benefitRefs.current[i]?.stopAnimation()}
                          >
                            <span
                              className="rounded-circle bg-danger text-white d-flex align-items-center justify-content-center flex-shrink-0 shadow-sm lh-1"
                              style={{ width: '32px', height: '32px' }}
                            >
                              <Icon size={16} ref={(el) => { benefitRefs.current[i] = el }} />
                            </span>
                            <div>
                              {(item.title || item.text) && (
                                <span className="text-dark fw-medium d-block">{item.title || item.text}</span>
                              )}
                              {descHtml && (
                                <div
                                  className="small text-secondary mt-1"
                                  dangerouslySetInnerHTML={{ __html: descHtml }}
                                />
                              )}
                            </div>
                          </div>
                        )
                      })}
                    </ScrollAnim>
                  )}
                </div>
              </div>
            </div>
          </section>
            )
          }

          if (sec.key === 'tiers') {
            return (
        <section key={sec.key} className="lb-brokers-tiers" id="categorias">
          <div className="container">
            {(tiersSec?.eyebrow || tiersSec?.title) && (
              <ScrollAnim animation="fade-up" className="lb-brokers-section-heading text-center">
                {tiersSec.eyebrow && <p className="lb-eyebrow text-uppercase">{tiersSec.eyebrow}</p>}
                {tiersSec.title && <SplitTitle as="h2" text={tiersSec.title} className="lb-brokers-section-title" />}
              </ScrollAnim>
            )}

            {/* Category Carousel Tabs */}
            <div className="lb-brokers-tiers__tabs" role="tablist">
              {categories.map((cat, idx) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === categoryIndex}
                  className={`lb-brokers-tiers__tab ${idx === categoryIndex ? 'lb-brokers-tiers__tab--active' : ''}`}
                  onClick={() => setCategoryIndex(idx)}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="lb-brokers-tiers__wrapper">
              <button
                type="button"
                className="lb-brokers-tiers__nav-btn lb-brokers-tiers__nav-btn--prev"
                aria-label="Categoría anterior"
                onClick={handlePrevCategory}
              >
                <ChevronLeft size={20} strokeWidth={2.5} />
              </button>

              <ScrollAnim animation="fade-up" delay={0.15} className="lb-brokers-tiers__table">
                <div className="lb-brokers-tiers__header">
                  <div className="lb-brokers-tiers__col-label">
                    <span className="lb-brokers-tiers__col-title">CATEGORÍAS DE BROKERS PARTNER</span>
                    <span className="lb-brokers-tiers__col-sub">CON BENEFICIOS EXCLUSIVOS</span>
                  </div>
                  {data.tiers.columns.map((col, i) => (
                    <div key={i} className={`lb-brokers-tiers__col-tier lb-brokers-tiers__col-tier--${i}`}>
                      <span className="lb-brokers-tiers__tier-name">{col.name}</span>
                      <span className="lb-brokers-tiers__tier-sub">{col.subtitle}</span>
                    </div>
                  ))}
                </div>

                <div className="lb-brokers-tiers__body-grid" key={activeCategory?.id}>
                  <div className="lb-brokers-tiers__col-category">
                    <span className="lb-brokers-tiers__category-badge">{activeCategory?.name}</span>
                  </div>

                  <div className="lb-brokers-tiers__rows">
                    {activeCategory?.rows.map((row, ri) => (
                      <div key={ri} className="lb-brokers-tiers__row">
                        <div className="lb-brokers-tiers__row-label">{row.label}</div>
                        {row.values.map((v, ci) => (
                          <div key={ci} className={`lb-brokers-tiers__cell lb-brokers-tiers__cell--${ci}`}>
                            {v ? (
                              <span className={`lb-brokers-tiers__check lb-brokers-tiers__check--${ci}`}>
                                <Check size={18} strokeWidth={2.5} />
                              </span>
                            ) : (
                              <span className="lb-brokers-tiers__na">NO APLICA</span>
                            )}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </ScrollAnim>

              <button
                type="button"
                className="lb-brokers-tiers__nav-btn lb-brokers-tiers__nav-btn--next"
                aria-label="Siguiente categoría"
                onClick={handleNextCategory}
              >
                <ChevronRight size={20} strokeWidth={2.5} />
              </button>
            </div>

            {/* Pagination dots & counter */}
            <div className="lb-brokers-tiers__pagination">
              <div className="lb-brokers-tiers__dots">
                {categories.map((cat, idx) => (
                  <button
                    key={cat.id}
                    type="button"
                    className={`lb-brokers-tiers__dot ${idx === categoryIndex ? 'lb-brokers-tiers__dot--active' : ''}`}
                    onClick={() => setCategoryIndex(idx)}
                    aria-label={`Ir a ${cat.name}`}
                  />
                ))}
              </div>
              <span className="lb-brokers-tiers__counter">
                {categoryIndex + 1} / {categories.length}
              </span>
            </div>
          </div>
        </section>
            )
          }

          if (sec.key === 'kam') {
            if (!kamSec) return null
            const kamCtaText = kamSec.data?.cta_text || ''
            const kamCtaHref = kamSec.data?.cta_href || '#'
            const kamCtaIcon = kamSec.data?.cta_icon || ''
            const kamCtaVariant = btnVariantClass(kamSec.data?.cta_variant, 'btn-danger')
            const kamSecondaryCtaText = kamSec.data?.secondary_cta_text || ''
            const kamSecondaryCtaHref = kamSec.data?.secondary_cta_href || '#'
            const kamSecondaryCtaIcon = kamSec.data?.secondary_cta_icon || ''
            const kamSecondaryCtaVariant = btnVariantClass(kamSec.data?.secondary_cta_variant, 'btn-outline-dark')
            return (
          <section key={sec.key} className={joinCssClasses('py-4 py-md-5 bg-white', sanitizeCssClass(kamSec.data?.section_class))} id="kam">
            <div className="container">
              <ScrollAnim animation="fade-up" className="d-flex flex-column align-items-center gap-4 text-center">
                {kamSec.title && (
                  <div className="d-flex align-items-center gap-2 fs-5 fw-bold text-dark">
                    <Mail size={22} className="text-danger flex-shrink-0" />
                    <span>{kamSec.title}</span>
                  </div>
                )}

                {(kamSec.content || kamItems.length > 0 || kamCtaText || kamSecondaryCtaText) && (
                  <div className="card border-0 bg-light rounded-4 p-4 p-md-4 shadow-sm w-100 text-start" style={{ maxWidth: '840px' }}>
                    <div className="row align-items-center g-3">
                      {kamSec.content && (
                        <div className={kamItems.length > 0 ? 'col-lg-7' : 'col-12'}>
                          {(kamSec.eyebrow || kamSec.subtitle) && (
                            <div className="d-flex align-items-center gap-2 mb-2">
                              {kamSec.eyebrow && <span className="badge text-bg-danger text-uppercase px-2 py-1">{kamSec.eyebrow}</span>}
                              {kamSec.subtitle && <span className="text-muted small fw-semibold">{kamSec.subtitle}</span>}
                            </div>
                          )}
                          <CmsRichContent
                            html={kamSec.content}
                            className="text-secondary mb-0 small lh-base"
                            ctaSlot={(align) => (kamCtaText || kamSecondaryCtaText) ? (
                              <div
                                className={`d-flex flex-wrap align-items-center gap-2 my-3 ${
                                  align === 'center'
                                    ? 'justify-content-center'
                                    : align === 'right'
                                      ? 'justify-content-end'
                                      : 'justify-content-start'
                                }`}
                              >
                                {kamCtaText && (
                                  <a
                                    href={kamCtaHref}
                                    className={`btn ${kamCtaVariant} fw-semibold px-4 py-2 rounded-3 shadow-sm d-inline-flex align-items-center justify-content-center gap-2`}
                                    target={kamCtaHref.startsWith('http') ? '_blank' : undefined}
                                    rel={kamCtaHref.startsWith('http') ? 'noopener noreferrer' : undefined}
                                  >
                                    <ButtonIcon name={kamCtaIcon} />
                                    <span>{kamCtaText}</span>
                                  </a>
                                )}
                                {kamSecondaryCtaText && (
                                  <a
                                    href={kamSecondaryCtaHref}
                                    className={`btn ${kamSecondaryCtaVariant} fw-semibold px-4 py-2 rounded-3 d-inline-flex align-items-center justify-content-center gap-2`}
                                    target={kamSecondaryCtaHref.startsWith('http') ? '_blank' : undefined}
                                    rel={kamSecondaryCtaHref.startsWith('http') ? 'noopener noreferrer' : undefined}
                                  >
                                    <ButtonIcon name={kamSecondaryCtaIcon} />
                                    <span>{kamSecondaryCtaText}</span>
                                  </a>
                                )}
                              </div>
                            ) : null}
                          />
                        </div>
                      )}
                      {kamItems.length > 0 && (
                        <div className={kamSec.content ? 'col-lg-5 ps-lg-4' : 'col-12'}>
                          <div className="d-flex flex-column gap-3">
                            {kamItems.map((kam, idx) => (
                              <div key={idx} className="d-flex flex-column">
                                {kam.eyebrow && (
                                  <span className="text-muted small text-uppercase fw-bold" style={{ fontSize: '0.75rem' }}>{kam.eyebrow}</span>
                                )}
                                {kam.name && <span className="fw-bold text-dark fs-6">{kam.name}</span>}
                                {kam.role && <span className="text-muted small mb-2">{kam.role}</span>}
                                {kam.extraHtml && (
                                  <div className="text-secondary small mb-2" dangerouslySetInnerHTML={{ __html: kam.extraHtml }} />
                                )}
                                {(kam.contactUrl || kam.email) && (
                                  <div className="d-flex flex-wrap gap-2">
                                    {kam.contactUrl && (
                                      <a
                                        href={kam.contactUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1 rounded-pill px-3"
                                      >
                                        <Phone size={13} />
                                        <span>{kam.isWhatsapp ? 'WhatsApp' : 'Contactar'}</span>
                                      </a>
                                    )}
                                    {kam.email && (
                                      <a
                                        href={`mailto:${kam.email}`}
                                        className="btn btn-sm btn-outline-dark d-inline-flex align-items-center gap-1 rounded-pill px-3"
                                      >
                                        <Mail size={13} />
                                        <span>Email</span>
                                      </a>
                                    )}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    {!hasCtaShortcode(kamSec.content) && (kamCtaText || kamSecondaryCtaText) && (
                      <div className="d-flex flex-wrap align-items-center gap-2 mt-3 pt-1">
                        {kamCtaText && (
                          <a
                            href={kamCtaHref}
                            className={`btn ${kamCtaVariant} fw-semibold px-4 py-2 rounded-3 shadow-sm d-inline-flex align-items-center justify-content-center gap-2`}
                            target={kamCtaHref.startsWith('http') ? '_blank' : undefined}
                            rel={kamCtaHref.startsWith('http') ? 'noopener noreferrer' : undefined}
                          >
                            <ButtonIcon name={kamCtaIcon} />
                            <span>{kamCtaText}</span>
                          </a>
                        )}
                        {kamSecondaryCtaText && (
                          <a
                            href={kamSecondaryCtaHref}
                            className={`btn ${kamSecondaryCtaVariant} fw-semibold px-4 py-2 rounded-3 d-inline-flex align-items-center justify-content-center gap-2`}
                            target={kamSecondaryCtaHref.startsWith('http') ? '_blank' : undefined}
                            rel={kamSecondaryCtaHref.startsWith('http') ? 'noopener noreferrer' : undefined}
                          >
                            <ButtonIcon name={kamSecondaryCtaIcon} />
                            <span>{kamSecondaryCtaText}</span>
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </ScrollAnim>
            </div>
          </section>
            )
          }

          if (sec.key === 'registration') {
            return (
        <section key={sec.key} className="lb-brokers-registration py-4 py-md-5" id="registro" ref={regRef}>
          <div className="lb-brokers-registration__bg" aria-hidden>
            {(regSec?.data?.video_url || regSec?.data?.image_url || regSec?.data?.mobile_image_url) && (
              <SectionMedia
                videoUrl={regSec?.data?.video_url ? resolveApiUrl(regSec.data.video_url) : null}
                imageUrl={regSec?.data?.image_url ? resolveApiUrl(regSec.data.image_url) : null}
                mobileImageUrl={regSec?.data?.mobile_image_url ? resolveApiUrl(regSec.data.mobile_image_url) : null}
                ariaHidden
                className="w-100 h-100 object-fit-cover d-block"
              />
            )}
            <div className="lb-brokers-registration__overlay" />
          </div>
          <div className="container position-relative z-1 py-lg-4">
            <ScrollAnim animation="fade-up" className="card bg-black text-white border border-light border-opacity-10 rounded-4 p-4 p-md-5 mx-auto shadow-lg" style={{ maxWidth: '840px' }}>
              {(regSec?.eyebrow || regSec?.title) && (
                <div className="lb-brokers-section-heading text-center mb-3">
                  {regSec.eyebrow && <p className="lb-eyebrow">{regSec.eyebrow}</p>}
                  {regSec.title && <SplitTitle as="h2" text={regSec.title} className="lb-brokers-registration__title text-white" />}
                </div>
              )}
              {regSec?.subtitle && <p className="text-white text-opacity-75 text-center mb-4">{regSec.subtitle}</p>}
              {formError && (
                <div className="alert alert-danger d-flex align-items-center gap-2 mb-3 py-2 px-3 small" role="alert">
                  <span>{formError}</span>
                </div>
              )}
              <form onSubmit={handleSubmit} className="lb-utm-form d-flex flex-column gap-3">
                <div className="row g-3">
                  {data.registration.fields.map((field) => (
                    <div key={field.name} className={field.col === 2 ? 'col-md-6' : 'col-12'}>
                      <label htmlFor={`broker-${field.name}`} className="form-label text-light text-opacity-75 small fw-semibold mb-1">{field.label}</label>
                      {field.name === 'whatsapp' ? (
                        <div className="input-group">
                          <span className="input-group-text bg-white text-secondary fw-semibold border-end-0 rounded-start-2">+56</span>
                          <input
                            id={`broker-${field.name}`}
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel-national"
                            maxLength={9}
                            name={field.name}
                            className="form-control bg-white text-dark rounded-end-2 py-2 px-3"
                            placeholder="9 1234 5678"
                            value={formData[field.name] || ''}
                            onChange={(e) => handleFieldChange(field.name, formatPhone(e.target.value))}
                            required
                          />
                        </div>
                      ) : (
                        <input
                          id={`broker-${field.name}`}
                          type={field.type}
                          inputMode={field.type === 'email' ? 'email' : undefined}
                          autoComplete={
                            field.type === 'email'
                              ? 'email'
                              : field.name === 'nombre'
                                ? 'name'
                                : field.name === 'empresa'
                                  ? 'organization'
                                  : undefined
                          }
                          name={field.name}
                          className="form-control bg-white text-dark rounded-2 py-2 px-3"
                          placeholder={field.placeholder}
                          value={formData[field.name] || ''}
                          onChange={(e) => handleFieldChange(field.name, e.target.value)}
                          required={field.name !== 'empresa'}
                        />
                      )}
                    </div>
                  ))}
                  {/* Turnstile Antispam */}
                  <div className="col-12 d-flex justify-content-center pt-2">
                    <Turnstile
                      theme="dark"
                      onVerify={(token) => setTurnstileToken(token)}
                      onExpire={() => setTurnstileToken(null)}
                    />
                  </div>
                </div>
                <div className="d-flex flex-column align-items-center gap-3 mt-4">
                  <button type="submit" className={`btn ${btnVariantClass(regSec?.data?.cta_variant, 'btn-danger')} fw-bold w-100 py-3 rounded-pill shadow d-inline-flex align-items-center justify-content-center gap-2`}>
                    <ButtonIcon name={regSec?.data?.cta_icon} />
                    <span>{regSec?.data?.cta_text || 'Enviar'}</span>
                  </button>
                  {regSec?.content && (
                    <CmsRichContent html={regSec.content} className="small text-white text-opacity-50 text-center mb-0" />
                  )}
                </div>
              </form>
            </ScrollAnim>
          </div>
        </section>
            )
          }

          if (sec.key === 'events') {
            if (eventTabs.length === 0) return null
            return (
          <section key={sec.key} className="py-4 py-md-5 bg-white" id="eventos">
            <div className="container py-lg-4">
              {(eventsSec?.eyebrow || eventsSec?.title) && (
                <ScrollAnim animation="fade-up" className="lb-brokers-section-heading text-center mb-4">
                  {eventsSec.eyebrow && <p className="lb-eyebrow">{eventsSec.eyebrow}</p>}
                  {eventsSec.title && <SplitTitle as="h2" text={eventsSec.title} className="lb-brokers-section-title" />}
                </ScrollAnim>
              )}

              <ScrollAnim animation="scale" delay={0.1} className="d-flex justify-content-center flex-wrap gap-2 my-4">
                {eventTabs.map((tab) => (
                  <button
                    key={tab.id}
                    className={`btn rounded-pill px-4 py-2 fw-bold ${tab.id === activeEventTab ? 'btn-danger shadow-sm' : 'btn-light text-secondary'}`}
                    onClick={() => handleEventTabChange(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </ScrollAnim>

              {/* Thumbnails Carousel + Fancybox */}
              <div className="position-relative px-md-5 my-4">
                {totalEventSlides > 1 && (
                  <>
                    <button
                      type="button"
                      className="btn btn-danger position-absolute top-50 start-0 translate-middle-y rounded-circle d-flex align-items-center justify-content-center shadow z-2"
                      style={{ width: '44px', height: '44px' }}
                      onClick={handlePrevEvent}
                      aria-label="Anterior"
                    >
                      <ChevronLeft size={22} strokeWidth={2.5} />
                    </button>

                    <button
                      type="button"
                      className="btn btn-danger position-absolute top-50 end-0 translate-middle-y rounded-circle d-flex align-items-center justify-content-center shadow z-2"
                      style={{ width: '44px', height: '44px' }}
                      onClick={handleNextEvent}
                      aria-label="Siguiente"
                    >
                      <ChevronRight size={22} strokeWidth={2.5} />
                    </button>
                  </>
                )}

                <div className="row row-cols-2 row-cols-lg-4 g-3 justify-content-center">
                  {currentEventPhotos
                    .slice(eventSlideIndex * perSlide, eventSlideIndex * perSlide + perSlide)
                    .map((photo, i) => {
                      const globalIdx = eventSlideIndex * perSlide + i
                      return (
                        <div key={`${activeTabId}-${globalIdx}`} className="col">
                          <a
                            href={photo.src}
                            onClick={(e) => openEventFancybox(e, globalIdx)}
                            className="d-block position-relative rounded-4 overflow-hidden shadow-sm lb-img-trigger ratio ratio-4x3 bg-light"
                            aria-label={photo.caption || `Ver imagen ${globalIdx + 1}`}
                          >
                            <img
                              src={photo.thumb}
                              alt={photo.caption || `Evento Broker ${activeTabId} - ${globalIdx + 1}`}
                              className="w-100 h-100 object-fit-cover d-block"
                              loading="lazy"
                              decoding="async"
                            />
                            {photo.isVideo ? (
                              <span className="position-absolute top-50 start-50 translate-middle d-inline-flex align-items-center justify-content-center rounded-circle bg-dark bg-opacity-75 text-white" style={{ width: '48px', height: '48px' }} aria-hidden="true">
                                <Play size={22} fill="currentColor" />
                              </span>
                            ) : (
                              <span className="lb-img-zoom-badge" aria-hidden="true">
                                <ZoomIn size={16} />
                              </span>
                            )}
                          </a>
                        </div>
                      )
                    })}
                </div>

                {totalEventSlides > 1 && (
                  <div className="d-flex justify-content-center align-items-center gap-1 mt-4 pt-2">
                    {Array.from({ length: totalEventSlides }).map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        className="btn p-0 border-0 bg-transparent d-inline-flex align-items-center justify-content-center"
                        style={{ minWidth: '44px', minHeight: '44px' }}
                        onClick={() => setEventSlideIndex(idx)}
                        aria-label={`Ir a grupo ${idx + 1}`}
                      >
                        <span
                          className={`d-block rounded-pill ${idx === eventSlideIndex ? 'bg-danger' : 'bg-secondary bg-opacity-25'}`}
                          style={{
                            width: idx === eventSlideIndex ? '26px' : '10px',
                            height: '10px',
                            transition: 'all 0.25s ease',
                          }}
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
            )
          }

          if (sec.key === 'alliances') {
            return alliancesLogos.length > 0 ? (
          <section key={sec.key} className="py-4 py-md-5 border-top border-bottom bg-white overflow-hidden" id="alianzas">
            {alliancesSec?.title && (
              <div className="container py-lg-3">
                <ScrollAnim animation="fade-up" className="text-center mb-4">
                  <p className="lb-eyebrow mb-0">{alliancesSec.title}</p>
                </ScrollAnim>
              </div>
            )}

            <div className="lb-brokers-alliances-marquee py-2">
              <div className="lb-brokers-alliances-track">
                {[...alliancesLogos, ...alliancesLogos].map((item, i) => (
                  <div key={i} className="lb-brokers-alliance-item d-flex align-items-center justify-content-center px-4">
                    <img
                      src={item.logo}
                      alt={item.name}
                      className="img-fluid"
                      style={{ maxHeight: '60px', maxWidth: '160px', objectFit: 'contain' }}
                      loading="lazy"
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : portalError ? (
          <section key={sec.key} id={sec.key} className="py-4 border-top bg-white">
            <div className="container text-center text-muted small">Sin información de eventos o alianzas disponible.</div>
          </section>
        ) : null
          }

          return <CmsSectionRenderer key={sec.key} section={sec} />
        })}
      </main>
      <Footer />
    </>
  )
}
