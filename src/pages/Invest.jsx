// ============================================================
// Invest Page — Figma "Invest" (node 2448:4)
// Texts loaded from CMS (/api/v1/pages/invest) with investData fallback
// ============================================================

import { useState, useEffect, useMemo, useCallback } from 'react'
import { Check, CheckCircle2, Presentation, Mail } from 'lucide-react'
import { useGsapAnimations } from '../hooks/useGsapAnimations.js'
import { useSeo } from '../hooks/useSeo.js'
import { usePageState } from '../hooks/usePageAssets.js'
import Navbar from '../components/layout/Navbar.jsx'
import Footer from '../components/layout/Footer.jsx'
import HeroShell from '../components/sections/HeroShell.jsx'
import ProjectsCatalog from '../components/sections/ProjectsCatalog.jsx'
import CmsSectionRenderer, { getOrderedSections } from '../components/sections/CmsSectionRenderer.jsx'
import ScrollAnim from '../components/ScrollAnim.jsx'
import Turnstile from '../components/common/Turnstile.jsx'
import { WhatsAppIcon } from '../components/icons/whatsapp.jsx'
import { apiFetch, fetchProjectsCatalog, resolveApiUrl } from '../lib/apiFetch.js'
import { joinCssClasses, sanitizeCssClass } from '../lib/cssClass.js'
import { formatComuna, sortProjectsByCustomOrder } from '../lib/projectUtils.js'
import { formatRut, validateRut, formatPhone, validatePhone, validateEmail } from '../lib/chileUtils.js'
import BsModal from '../components/common/BsModal.jsx'
import ButtonIcon from '../components/common/ButtonIcon.jsx'
import SectionMedia from '../components/common/SectionMedia.jsx'

const RENT_OPTIONS = [
  'Menos de $1.000.000',
  'Entre $1.000.000 y $1.800.000',
  'Entre $1.800.000 y $2.500.000',
  'Entre $2.500.000 y $3.500.000',
  'Sobre $3.500.000',
]

const cleanHtml = (html) => {
  if (!html || typeof html !== 'string') return null
  const text = html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim()
  return text ? html : null
}

const isInvestProject = (p) => {
  const tipos = Array.isArray(p?.tipo) ? p.tipo : typeof p?.tipo === 'string' ? [p.tipo] : []
  return tipos.some((t) => String(t).trim().toLowerCase() === 'invest')
}

function ImageWithSkeleton({ src, mobileSrc, alt, className = '', style, minHeight = '320px', dark = false }) {
  const primarySrc = src || mobileSrc || ''
  const [loadedSrc, setLoadedSrc] = useState(null)
  const isLoaded = Boolean(primarySrc) && loadedSrc === primarySrc

  const imgEl = primarySrc ? (
    <img
      src={primarySrc}
      alt={alt}
      className={className}
      style={{ ...style, opacity: isLoaded ? 1 : 0, transition: 'opacity 0.25s ease' }}
      onLoad={() => setLoadedSrc(primarySrc)}
      onError={() => setLoadedSrc(primarySrc)}
    />
  ) : null

  return (
    <div
      className="position-relative w-100 h-100 overflow-hidden"
      style={!isLoaded ? { minHeight } : undefined}
    >
      {!isLoaded && (
        <div
          className="placeholder-glow position-absolute top-0 start-0 w-100 h-100"
          aria-hidden="true"
        >
          <span
            className={`placeholder w-100 h-100 d-block ${dark ? 'bg-secondary opacity-25' : 'bg-secondary opacity-25'}`}
          />
        </div>
      )}
      {imgEl && (
        mobileSrc && mobileSrc !== primarySrc ? (
          <picture>
            <source media="(max-width: 767.98px)" srcSet={mobileSrc} />
            {imgEl}
          </picture>
        ) : imgEl
      )}
    </div>
  )
}

function mergeInvestContent(apiPage, pageLoaded) {
  const sections = Array.isArray(apiPage?.sections) ? apiPage.sections : []
  const byKey = Object.fromEntries(
    sections.filter((s) => s.is_active !== false).map((s) => [s.key, s])
  )

  const heroSec = byKey.hero
  const statsSec = byKey.stats
  const statsItems = Array.isArray(statsSec?.data?.items) ? statsSec.data.items : []
  const vpSec = byKey.value_prop
  const vpItems = Array.isArray(vpSec?.data?.items) ? vpSec.data.items : []
  const formSec = byKey.lead_form
  const advSec = byKey.advisory
  const advItems = Array.isArray(advSec?.data?.items) ? advSec.data.items : []
  const smartSec = byKey.smart_banner
  const procSec = byKey.process
  const procItems = Array.isArray(procSec?.data?.items) ? procSec.data.items : []

  const resolveImg = (apiUrl) => (pageLoaded && apiUrl ? resolveApiUrl(apiUrl) : null)

  return {
    hero: {
      title: heroSec?.title || '',
      titleItalic: heroSec?.subtitle || '',
      contentHtml: cleanHtml(heroSec?.content),
      ctaText: heroSec?.data?.cta_text || '',
      ctaHref: heroSec?.data?.cta_href || '#formulario',
      ctaIcon: heroSec?.data?.cta_icon || '',
      secondaryCtaText: heroSec?.data?.secondary_cta_text || '',
      secondaryCtaHref: heroSec?.data?.secondary_cta_href || '#formulario',
      secondaryCtaIcon: heroSec?.data?.secondary_cta_icon || '',
      backgroundImage: resolveImg(apiPage?.hero?.image_url),
      mobileBackgroundImage: resolveImg(apiPage?.hero?.mobile_image_url),
      videoUrl: resolveImg(apiPage?.hero?.video_url),
      sectionClass: sanitizeCssClass(apiPage?.hero?.section_class || heroSec?.data?.section_class),
      imageClass: sanitizeCssClass(apiPage?.hero?.image_class || heroSec?.data?.image_class),
    },
    statsSection: statsSec
      ? {
        eyebrow: statsSec.eyebrow || '',
        title: statsSec.title || '',
        subtitle: statsSec.subtitle || '',
        contentHtml: cleanHtml(statsSec.content),
      }
      : null,
    stats: statsItems,
    valueProp: vpSec
      ? {
        eyebrow: vpSec.eyebrow || '',
        title: vpSec.title || '',
        contentHtml: cleanHtml(vpSec.content),
        description: vpSec.subtitle || '',
        image: resolveImg(vpSec.data?.image_url),
        mobileImage: resolveImg(vpSec.data?.mobile_image_url),
        video: resolveImg(vpSec.data?.video_url),
        videoControls: Boolean(vpSec.data?.video_controls),
        items: vpItems,
      }
      : null,
    leadForm: formSec
      ? {
        title: formSec.title || '',
        subtitle: formSec.subtitle || '',
        rentOptions: RENT_OPTIONS,
        submitText: formSec.data?.cta_text || 'Enviar',
        submitIcon: formSec.data?.cta_icon || '',
      }
      : null,
    advisory: advSec
      ? {
        eyebrow: advSec.eyebrow || '',
        title: advSec.title || '',
        contentHtml: cleanHtml(advSec.content),
        description: advSec.subtitle || '',
        image: resolveImg(advSec.data?.image_url),
        mobileImage: resolveImg(advSec.data?.mobile_image_url),
        video: resolveImg(advSec.data?.video_url),
        videoControls: Boolean(advSec.data?.video_controls),
        cards: advItems,
      }
      : null,
    smartBanner: smartSec
      ? {
        eyebrow: smartSec.eyebrow || '',
        title: smartSec.title || '',
        contentHtml: cleanHtml(smartSec.content),
        description: smartSec.subtitle || '',
        ctaText: smartSec.data?.cta_text || '',
        ctaHref: smartSec.data?.cta_href || '',
        ctaIcon: smartSec.data?.cta_icon || '',
        image: resolveImg(smartSec.data?.image_url),
        mobileImage: resolveImg(smartSec.data?.mobile_image_url),
        video: resolveImg(smartSec.data?.video_url),
        videoControls: Boolean(smartSec.data?.video_controls),
      }
      : null,
    process: procSec
      ? {
        title: procSec.title || '',
        subtitle: procSec.subtitle || '',
        steps: procItems.map((item) => ({
          ...item,
          image: resolveImg(item.image_url),
        })),
      }
      : null,
  }
}

export default function Invest() {
  useGsapAnimations()

  const { page: apiPage, loading: pageLoading } = usePageState('invest')
  const pageLoaded = !pageLoading || Boolean(apiPage)
  const [apiProjects, setApiProjects] = useState([])
  const [investProjects, setInvestProjects] = useState([])
  const [projectsLoading, setProjectsLoading] = useState(true)
  const [projectsError, setProjectsError] = useState(null)
  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    rut: '',
    email: '',
    telefono: '',
    renta: '',
    comuna: '',
    proyecto: '',
  })
  const [formSubmitting, setFormSubmitting] = useState(false)
  const [formSubmitted, setFormSubmitted] = useState(false)
  const [turnstileToken, setTurnstileToken] = useState(null)
  const [formError, setFormError] = useState('')

  // Invest advisors modal state
  const [showAdvisorsModal, setShowAdvisorsModal] = useState(false)
  const [advisors, setAdvisors] = useState([])
  const [advisorsLoaded, setAdvisorsLoaded] = useState(false)
  const [advisorsLoading, setAdvisorsLoading] = useState(false)

  const data = useMemo(() => mergeInvestContent(apiPage, pageLoaded), [apiPage, pageLoaded])
  const orderedSections = useMemo(() => getOrderedSections(apiPage), [apiPage])

  useSeo({
    title: apiPage?.seo?.title || 'Inversión Inmobiliaria y Departamentos con Rentabilidad | Inmobiliaria Leben',
    description:
      apiPage?.seo?.description ||
      'Asesoría especializada para inversionistas. Rentabiliza tu patrimonio con departamentos de alta demanda y plusvalía en el sur de Chile y Santiago.',
    canonical: '/invest',
  })

  useEffect(() => {
    let cancelled = false

    fetchProjectsCatalog().then(({ data: rows, error }) => {
      if (cancelled) return
      if (!error && Array.isArray(rows)) {
        setApiProjects(rows)
        setInvestProjects(rows.filter(isInvestProject))
        setProjectsError(null)
      } else if (error) {
        setProjectsError(error)
      }
      setProjectsLoading(false)
    })

    return () => {
      cancelled = true
    }
  }, [])

  const loadInvestAdvisors = useCallback(async () => {
    if (advisorsLoaded || advisorsLoading) return
    setAdvisorsLoading(true)

    const { data: rows, error } = await apiFetch('/api/v1/asesores?tipo=invest')
    if (!error && Array.isArray(rows) && rows.length > 0) {
      setAdvisors(rows)
      setAdvisorsLoaded(true)
      setAdvisorsLoading(false)
      return
    }

    // Fallback when /api/v1/asesores is not deployed yet: derive Invest advisors from projects with tipo 'invest'
    const sourceProjects = apiProjects.length > 0
      ? apiProjects
      : ((await apiFetch('/api/v1/proyectos?perPage=100&campos=id,name,slug,comuna,tipo,sort_order')).data || [])

    const investProjects = Array.isArray(sourceProjects)
      ? sourceProjects.filter(isInvestProject)
      : []

    if (investProjects.length > 0) {
      const results = await Promise.all(
        investProjects.map((p) =>
          apiFetch(`/api/v1/proyectos/${p.id}?include_asesores=1`).then(({ data: detail }) => ({
            project: p,
            asesores: Array.isArray(detail?.asesores) ? detail.asesores : [],
          }))
        )
      )

      const byKey = new Map()
      for (const { project, asesores } of results) {
        for (const a of asesores) {
          const key = a.id || a.email || a.full_name || a.name
          if (!key) continue
          const existing = byKey.get(key)
          const projEntry = { id: project.id, name: project.name, slug: project.slug, comuna: project.comuna }
          if (existing) {
            if (!existing.proyectos.some((ep) => ep.id === project.id)) {
              existing.proyectos.push(projEntry)
            }
          } else {
            byKey.set(key, {
              id: a.id || key,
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
      setAdvisors(Array.from(byKey.values()).sort((a, b) => a.full_name.localeCompare(b.full_name, 'es')))
    }

    setAdvisorsLoaded(true)
    setAdvisorsLoading(false)
  }, [advisorsLoaded, advisorsLoading, apiProjects])

  useEffect(() => {
    if (!projectsLoading && !advisorsLoaded && !advisorsLoading) {
      loadInvestAdvisors()
    }
  }, [projectsLoading, advisorsLoaded, advisorsLoading, loadInvestAdvisors])

  const openAdvisorsModal = () => {
    setShowAdvisorsModal(true)
    loadInvestAdvisors()
  }

  const communeOptions = useMemo(() => {
    return [...new Set(apiProjects.map((p) => formatComuna((p.comuna || '').trim())).filter(Boolean))].sort((a, b) =>
      a.localeCompare(b, 'es')
    )
  }, [apiProjects])

  const projectOptions = useMemo(() => {
    const filtered = formData.comuna
      ? apiProjects.filter((p) => formatComuna((p.comuna || '').trim()) === formData.comuna)
      : apiProjects
    return sortProjectsByCustomOrder(filtered).map((p) => p.name).filter(Boolean)
  }, [apiProjects, formData.comuna])

  const handleFieldChange = (name, value) => {
    setFormData((prev) => {
      const next = { ...prev, [name]: value }
      if (name === 'comuna') {
        const validInCommune = apiProjects
          .filter((p) => !value || formatComuna((p.comuna || '').trim()) === value)
          .map((p) => p.name)
        if (prev.proyecto && !validInCommune.includes(prev.proyecto)) {
          next.proyecto = ''
        }
      }
      return next
    })
    if (formError) setFormError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateRut(formData.rut)) {
      setFormError('RUT inválido. Por favor, verifica el número y dígito verificador.')
      return
    }
    if (!validateEmail(formData.email)) {
      setFormError('Correo electrónico no válido.')
      return
    }
    if (!validatePhone(formData.telefono)) {
      setFormError('Teléfono no válido. Debe tener 9 dígitos chilenos.')
      return
    }
    if (!turnstileToken) {
      setFormError('Por favor, completa la verificación de seguridad Turnstile.')
      return
    }

    setFormError('')
    setFormSubmitting(true)
    const { error } = await apiFetch('/api/v1/contact-submissions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        channel: 'investor',
        fields: {
          name: formData.nombre,
          apellido: formData.apellido,
          rut: formData.rut,
          email: formData.email,
          phone: `+56${formData.telefono}`,
          rango_renta: formData.renta,
          comuna: formData.comuna,
          proyecto: formData.proyecto,
        },
        turnstile_token: turnstileToken,
      }),
    })
    setFormSubmitting(false)

    if (error) {
      setFormError('No pudimos enviar tu solicitud en este momento. Intenta nuevamente.')
      window.utmTagLeben?.track('form_error', { form: 'invest', reason: 'api_error' })
      return
    }

    window.utmTagLeben?.track('form_submit', { form: 'invest', proyecto: formData.proyecto })
    setFormSubmitted(true)
  }

  const getAdvisorWhatsappHref = (advisor) => {
    if (advisor.whatsapp_url) return resolveApiUrl(advisor.whatsapp_url)
    const digits = String(advisor.whatsapp_owner || '').replace(/\D/g, '')
    if (!digits) return null
    const msg = `Hola ${advisor.full_name}, me gustaría recibir asesoría de Leben Invest.`
    return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`
  }

  const getInitials = (name = '') =>
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('') || 'LI'

  return (
    <div className="lb-invest-page">
      <Navbar />

      <main id="main-invest">
        {/* ======================= HERO ======================= */}
        <HeroShell
          className={joinCssClasses('lb-invest-hero d-flex align-items-center', data.hero.sectionClass)}
          video={data.hero.videoUrl || undefined}
          image={data.hero.backgroundImage}
          mobileImage={data.hero.mobileBackgroundImage || undefined}
          bgWrapClassName="lb-invest-hero__bg"
          bgClassName={data.hero.imageClass}
          overlayClassName="lb-invest-hero__overlay"
        >
          <div className="container position-relative z-2">
            <div style={{ maxWidth: '720px' }}>
              {(data.hero.title || data.hero.titleItalic) && (
                <ScrollAnim animation="fade-up" delay={0.1}>
                  <h1 className="display-3 fw-bold text-white mb-2 lh-sm">
                    {data.hero.title && <span className="d-block">{data.hero.title}</span>}
                    {data.hero.titleItalic && (
                      <span className="d-block fst-italic fw-normal fs-1">{data.hero.titleItalic}</span>
                    )}
                  </h1>
                </ScrollAnim>
              )}

              {data.hero.contentHtml && (
                <ScrollAnim animation="fade-up" delay={0.2}>
                  <div
                    className="text-white text-opacity-75 mb-4"
                    style={{ maxWidth: '520px' }}
                    dangerouslySetInnerHTML={{ __html: data.hero.contentHtml }}
                  />
                </ScrollAnim>
              )}

              {(data.hero.ctaText || data.hero.secondaryCtaText) && (
                <ScrollAnim animation="fade-up" delay={0.3}>
                  <div className="d-flex flex-column align-items-start gap-3">
                    {data.hero.ctaText && (
                      <a href={data.hero.ctaHref} className="btn btn-danger fw-semibold px-4 py-2 rounded-3 shadow-sm d-inline-flex align-items-center justify-content-center gap-2">
                        <ButtonIcon name={data.hero.ctaIcon} />
                        <span>{data.hero.ctaText}</span>
                      </a>
                    )}
                    {data.hero.secondaryCtaText && (
                      <a
                        href={data.hero.secondaryCtaHref}
                        className="text-white fw-semibold small text-decoration-none d-inline-flex align-items-center gap-2"
                      >
                        <ButtonIcon name={data.hero.secondaryCtaIcon} size={15} />
                        <span>{data.hero.secondaryCtaText}</span>
                      </a>
                    )}
                  </div>
                </ScrollAnim>
              )}
            </div>
          </div>
        </HeroShell>

        {orderedSections.map((sec) => {
          if (sec.key === 'stats') {
            if (
              data.stats.length === 0 &&
              !data.statsSection?.eyebrow &&
              !data.statsSection?.title &&
              !data.statsSection?.subtitle &&
              !data.statsSection?.contentHtml
            ) return null
            return (
          <section key={sec.key} id="stats" className={joinCssClasses('py-5 bg-white', sanitizeCssClass(sec.data?.section_class))}>
            <div className="container">
              {(data.statsSection?.eyebrow ||
                data.statsSection?.title ||
                data.statsSection?.subtitle ||
                data.statsSection?.contentHtml) && (
                <ScrollAnim animation="fade-up" className="text-center mb-4 mb-md-5">
                  {data.statsSection.eyebrow && (
                    <p className="lb-invest-eyebrow mb-2">{data.statsSection.eyebrow}</p>
                  )}
                  {data.statsSection.title && (
                    <h2 className="h2 fw-bold text-dark mb-2">{data.statsSection.title}</h2>
                  )}
                  {data.statsSection.subtitle && (
                    <p className="text-secondary mb-0">{data.statsSection.subtitle}</p>
                  )}
                  {data.statsSection.contentHtml && (
                    <div
                      className="text-secondary mt-2"
                      dangerouslySetInnerHTML={{ __html: data.statsSection.contentHtml }}
                    />
                  )}
                </ScrollAnim>
              )}
              {data.stats.length > 0 && (
                <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4 text-center align-items-start">
                  {data.stats.map((stat, i) => {
                    const descHtml = cleanHtml(stat.description)
                    return (
                      <div key={i} className={joinCssClasses('col', sec.data?.items_divider ? 'lb-item-divider' : '')}>
                        <ScrollAnim animation="fade-up" delay={0.06 * i}>
                          {stat.eyebrow && <p className="lb-invest-eyebrow mb-2">{stat.eyebrow}</p>}
                          {stat.title && <p className="h3 fw-bold text-dark lh-sm mb-2">{stat.title}</p>}
                          {descHtml && (
                            <div
                              className="text-dark mb-2"
                              dangerouslySetInnerHTML={{ __html: descHtml }}
                            />
                          )}
                          {stat.footnote && <p className="small text-secondary mb-0">{stat.footnote}</p>}
                        </ScrollAnim>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </section>
            )
          }

          if (sec.key === 'value_prop') {
            if (!data.valueProp) return null
            return (
          <section key={sec.key} className={joinCssClasses('py-4 py-md-5 bg-white', sanitizeCssClass(sec.data?.section_class))} id="oportunidad">
            <div className="container py-lg-4">
              <div className="row align-items-stretch g-5">
                <div className={data.valueProp.image || data.valueProp.mobileImage || data.valueProp.video ? 'col-lg-6 align-self-center' : 'col-12'}>
                  <ScrollAnim animation="fade-up">
                    {data.valueProp.eyebrow && <p className="lb-invest-eyebrow">{data.valueProp.eyebrow}</p>}
                    {data.valueProp.title && (
                      <h2
                        className="h2 fw-semibold text-dark mb-3"
                        dangerouslySetInnerHTML={{ __html: data.valueProp.title }}
                      />
                    )}
                    {data.valueProp.contentHtml ? (
                      <div
                        className="text-secondary mb-4"
                        dangerouslySetInnerHTML={{ __html: data.valueProp.contentHtml }}
                      />
                    ) : data.valueProp.description ? (
                      <p className="text-secondary mb-4">{data.valueProp.description}</p>
                    ) : null}

                    {data.valueProp.items.length > 0 && (
                      <div className="d-flex flex-column gap-3">
                        {data.valueProp.items.map((item, i) => (
                          <div key={i} className="d-flex align-items-start gap-3">
                            <div
                              className="rounded-circle bg-success text-white d-flex align-items-center justify-content-center flex-shrink-0 mt-1"
                              style={{ width: '24px', height: '24px' }}
                            >
                              <Check size={14} strokeWidth={3} />
                            </div>
                            <div>
                              <span className="text-dark">{item.title || item.text}</span>
                              {item.footnote && <span className="small text-muted d-block mt-1">{item.footnote}</span>}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </ScrollAnim>
                </div>

                {(data.valueProp.video || data.valueProp.image || data.valueProp.mobileImage) && (
                  <div className="col-lg-6">
                    <ScrollAnim animation="fade-up" delay={0.15} className="lb-split-media rounded-4 shadow-sm">
                      {data.valueProp.video ? (
                        <SectionMedia
                          videoUrl={data.valueProp.video}
                          imageUrl={data.valueProp.image}
                          mobileImageUrl={data.valueProp.mobileImage}
                          alt={data.valueProp.eyebrow || ''}
                          controls={data.valueProp.videoControls}
                          className="w-100 d-block"
                        />
                      ) : (
                        <ImageWithSkeleton
                          src={data.valueProp.image}
                          mobileSrc={data.valueProp.mobileImage}
                          alt={data.valueProp.eyebrow || ''}
                          className="w-100 d-block"
                          minHeight="35dvh"
                        />
                      )}
                    </ScrollAnim>
                  </div>
                )}
              </div>
            </div>
          </section>
            )
          }

          if (sec.key === 'lead_form') {
            if (!data.leadForm) return null
            return (
        <section key={sec.key} className="py-5 bg-dark text-white" id="formulario">
          <div className="container py-lg-2">
            <ScrollAnim animation="fade-up">
              {(data.leadForm.title || data.leadForm.subtitle) && (
                <div className="text-center mb-4">
                  {data.leadForm.title && <h2 className="h2 fw-bold text-white mb-2">{data.leadForm.title}</h2>}
                  {data.leadForm.subtitle && <p className="text-secondary mb-0">{data.leadForm.subtitle}</p>}
                </div>
              )}

              {formSubmitted && (
                <div className="alert alert-success d-flex align-items-center gap-2 mb-4" role="alert">
                  <Check size={20} />
                  <span>¡Gracias! Tu solicitud ha sido enviada con éxito. Te contactaremos a la brevedad.</span>
                </div>
              )}

              {formError && (
                <div className="alert alert-danger d-flex align-items-center gap-2 mb-4" role="alert">
                  <span>{formError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="lb-utm-form">
                <div className="row g-3">
                  {/* Row 1 */}
                  <div className="col-md-4">
                    <label htmlFor="inv-nombre" className="form-label text-light text-opacity-75 small fw-medium mb-1">
                      Nombre*
                    </label>
                    <input
                      id="inv-nombre"
                      type="text"
                      autoComplete="given-name"
                      className="form-control rounded-2 bg-white text-dark"
                      value={formData.nombre}
                      onChange={(e) => handleFieldChange('nombre', e.target.value)}
                      required
                    />
                  </div>

                  <div className="col-md-4">
                    <label htmlFor="inv-apellido" className="form-label text-light text-opacity-75 small fw-medium mb-1">
                      Apellido*
                    </label>
                    <input
                      id="inv-apellido"
                      type="text"
                      autoComplete="family-name"
                      className="form-control rounded-2 bg-white text-dark"
                      value={formData.apellido}
                      onChange={(e) => handleFieldChange('apellido', e.target.value)}
                      required
                    />
                  </div>

                  <div className="col-md-4">
                    <label htmlFor="inv-rut" className="form-label text-light text-opacity-75 small fw-medium mb-1">
                      RUT*
                    </label>
                    <input
                      id="inv-rut"
                      type="text"
                      autoComplete="off"
                      maxLength={12}
                      className="form-control rounded-2 bg-white text-dark"
                      placeholder="12345678-0"
                      value={formData.rut}
                      onChange={(e) => handleFieldChange('rut', formatRut(e.target.value))}
                      required
                    />
                  </div>

                  {/* Row 2 */}
                  <div className="col-md-4">
                    <label htmlFor="inv-email" className="form-label text-light text-opacity-75 small fw-medium mb-1">
                      Correo Electrónico*
                    </label>
                    <input
                      id="inv-email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      className="form-control rounded-2 bg-white text-dark"
                      value={formData.email}
                      onChange={(e) => handleFieldChange('email', e.target.value)}
                      required
                    />
                  </div>

                  <div className="col-md-4">
                    <label htmlFor="inv-telefono" className="form-label text-light text-opacity-75 small fw-medium mb-1">
                      Teléfono*
                    </label>
                    <div className="input-group">
                      <span className="input-group-text bg-white text-secondary fw-semibold border-end-0">+56</span>
                      <input
                        id="inv-telefono"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel-national"
                        maxLength={9}
                        className="form-control rounded-2 bg-white text-dark"
                        placeholder="9 1234 5678"
                        value={formData.telefono}
                        onChange={(e) => handleFieldChange('telefono', formatPhone(e.target.value))}
                        required
                      />
                    </div>
                  </div>

                  <div className="col-md-4">
                    <label htmlFor="inv-renta" className="form-label text-light text-opacity-75 small fw-medium mb-1">
                      ¿En qué rango se encuentra tu renta líquida?*
                    </label>
                    <select
                      id="inv-renta"
                      className="form-select rounded-2 bg-white text-dark"
                      value={formData.renta}
                      onChange={(e) => handleFieldChange('renta', e.target.value)}
                      required
                    >
                      <option value="">—Por favor, elige una opción—</option>
                      {data.leadForm.rentOptions.map((opt, i) => (
                        <option key={i} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Row 3 */}
                  <div className="col-md-4">
                    <label htmlFor="inv-comuna" className="form-label text-light text-opacity-75 small fw-medium mb-1">
                      Comuna*
                    </label>
                    <select
                      id="inv-comuna"
                      className="form-select rounded-2 bg-white text-dark"
                      value={formData.comuna}
                      onChange={(e) => handleFieldChange('comuna', e.target.value)}
                      required
                    >
                      <option value="">Comuna donde quieres invertir</option>
                      {communeOptions.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-4">
                    <label htmlFor="inv-proyecto" className="form-label text-light text-opacity-75 small fw-medium mb-1">
                      Proyecto*
                    </label>
                    <select
                      id="inv-proyecto"
                      className="form-select rounded-2 bg-white text-dark"
                      value={formData.proyecto}
                      onChange={(e) => handleFieldChange('proyecto', e.target.value)}
                      required
                    >
                      <option value="">Proyecto</option>
                      {projectOptions.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-4 d-flex align-items-end">
                    <button
                      type="submit"
                      disabled={formSubmitting}
                      className="btn btn-danger w-100 fw-bold py-2 rounded-2 shadow-sm d-inline-flex align-items-center justify-content-center gap-2"
                    >
                      {!formSubmitting && <ButtonIcon name={data.leadForm.submitIcon} />}
                      <span>{formSubmitting ? 'Enviando...' : data.leadForm.submitText}</span>
                    </button>
                  </div>

                  {/* Turnstile Antispam */}
                  <div className="col-12 pt-1">
                    <Turnstile
                      theme="dark"
                      onVerify={(token) => setTurnstileToken(token)}
                      onExpire={() => setTurnstileToken(null)}
                    />
                  </div>
                </div>
              </form>
            </ScrollAnim>
          </div>
        </section>
            )
          }

          if (sec.key === 'advisory') {
            if (!data.advisory) return null
            return (
          <section key={sec.key} id="advisory" className="py-5 bg-white">
            <div className="container py-lg-4">
              <div className="row align-items-stretch g-5">
                {(data.advisory.video || data.advisory.image || data.advisory.mobileImage) && (
                  <div className="col-lg-6">
                    <ScrollAnim animation="fade-up" className="lb-split-media rounded-4 shadow-sm">
                      {data.advisory.video ? (
                        <SectionMedia
                          videoUrl={data.advisory.video}
                          imageUrl={data.advisory.image}
                          mobileImageUrl={data.advisory.mobileImage}
                          alt={data.advisory.title || ''}
                          controls={data.advisory.videoControls}
                          className="w-100 d-block"
                        />
                      ) : (
                        <ImageWithSkeleton
                          src={data.advisory.image}
                          mobileSrc={data.advisory.mobileImage}
                          alt={data.advisory.title || ''}
                          className="w-100 d-block"
                          minHeight="35dvh"
                        />
                      )}
                    </ScrollAnim>
                  </div>
                )}

                <div className={data.advisory.video || data.advisory.image || data.advisory.mobileImage ? 'col-lg-6 align-self-center' : 'col-12'}>
                  <ScrollAnim animation="fade-up" delay={0.15}>
                    {data.advisory.eyebrow && <p className="lb-invest-eyebrow">{data.advisory.eyebrow}</p>}
                    {data.advisory.title && <h2 className="h2 fw-semibold text-dark mb-3">{data.advisory.title}</h2>}
                    {data.advisory.contentHtml ? (
                      <div
                        className="text-secondary mb-4"
                        dangerouslySetInnerHTML={{ __html: data.advisory.contentHtml }}
                      />
                    ) : data.advisory.description ? (
                      <p className="text-secondary mb-4">{data.advisory.description}</p>
                    ) : null}

                    {data.advisory.cards.length > 0 && (
                      <div className="d-flex flex-column gap-3">
                        {data.advisory.cards.map((c, i) => (
                          <div key={i} className="d-flex align-items-start gap-3">
                            <div className="text-success flex-shrink-0 mt-1">
                              <CheckCircle2 size={18} strokeWidth={2.5} />
                            </div>
                            <div>
                              {c.title && <h3 className="h6 fw-semibold text-dark mb-1">{c.title}</h3>}
                              {c.description && (
                                <div
                                  className="small text-muted mb-0"
                                  dangerouslySetInnerHTML={{ __html: c.description }}
                                />
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </ScrollAnim>
                </div>
              </div>
            </div>
          </section>
            )
          }

          if (sec.key === 'smart_banner') {
            if (!data.smartBanner) return null
            return (
          <section key={sec.key} id="smart-banner" className="text-white p-0 overflow-hidden" style={{ backgroundColor: '#141414' }}>
            <div className="container-fluid px-0">
              <ScrollAnim animation="fade-up" className="row g-0 align-items-stretch">
                {(data.smartBanner.video || data.smartBanner.image || data.smartBanner.mobileImage) && (
                  <div className="col-lg-5">
                    <div className="lb-split-media">
                      {data.smartBanner.video ? (
                        <SectionMedia
                          videoUrl={data.smartBanner.video}
                          imageUrl={data.smartBanner.image}
                          mobileImageUrl={data.smartBanner.mobileImage}
                          alt={data.smartBanner.eyebrow || ''}
                          controls={data.smartBanner.videoControls}
                          className="w-100 d-block"
                        />
                      ) : (
                        <ImageWithSkeleton
                          src={data.smartBanner.image}
                          mobileSrc={data.smartBanner.mobileImage}
                          alt={data.smartBanner.eyebrow || ''}
                          className="w-100 d-block"
                          minHeight="35dvh"
                          dark
                        />
                      )}
                    </div>
                  </div>
                )}

                <div className={`${data.smartBanner.video || data.smartBanner.image ? 'col-lg-7' : 'col-12'} d-flex align-items-center`}>
                  <div className="p-4 p-md-5 w-100" style={{ maxWidth: '720px' }}>
                    {data.smartBanner.eyebrow && <p className="lb-invest-eyebrow">{data.smartBanner.eyebrow}</p>}
                    {data.smartBanner.title && (
                      <h2
                        className="display-6 fw-medium text-white mb-3"
                        dangerouslySetInnerHTML={{ __html: data.smartBanner.title }}
                      />
                    )}
                    {data.smartBanner.contentHtml ? (
                      <div
                        className="text-white text-opacity-75 mb-4"
                        dangerouslySetInnerHTML={{ __html: data.smartBanner.contentHtml }}
                      />
                    ) : data.smartBanner.description ? (
                      <p className="text-white text-opacity-75 mb-4">{data.smartBanner.description}</p>
                    ) : null}
                    {data.smartBanner.ctaText && (
                      data.smartBanner.ctaHref ? (
                        <a
                          href={data.smartBanner.ctaHref}
                          className="btn btn-danger rounded-pill px-4 py-3 fw-semibold text-uppercase w-100 d-inline-flex align-items-center justify-content-center gap-2"
                        >
                          <ButtonIcon name={data.smartBanner.ctaIcon} />
                          <span>{data.smartBanner.ctaText}</span>
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={openAdvisorsModal}
                          className="btn btn-danger rounded-pill px-4 py-3 fw-semibold text-uppercase w-100 d-inline-flex align-items-center justify-content-center gap-2"
                        >
                          <ButtonIcon name={data.smartBanner.ctaIcon} />
                          <span>{data.smartBanner.ctaText}</span>
                        </button>
                      )
                    )}
                    {advisors.length > 0 && (
                      <div className="row row-cols-1 row-cols-sm-2 g-3 mt-4">
                        {advisors.map((advisor) => {
                          const waDigits = String(advisor.whatsapp_owner || '').replace(/\D/g, '')
                          const waHref = advisor.whatsapp_url
                            || (waDigits ? `https://wa.me/${waDigits}?text=${encodeURIComponent(`Hola ${advisor.full_name}, me gustaría recibir asesoría de Leben Invest.`)}` : '')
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
                                    width={84}
                                    height={84}
                                    loading="lazy"
                                    decoding="async"
                                    className="rounded-circle object-fit-cover flex-shrink-0"
                                    style={{ width: '84px', height: '84px' }}
                                  />
                                ) : (
                                  <div
                                    className="rounded-circle bg-secondary bg-opacity-25 text-white fw-semibold d-flex align-items-center justify-content-center flex-shrink-0"
                                    style={{ width: '84px', height: '84px' }}
                                    aria-hidden="true"
                                  >
                                    {initials || 'LI'}
                                  </div>
                                )}
                                <div className="flex-grow-1 min-w-0 text-center d-flex flex-column gap-2">
                                  <p className="fw-medium text-white mb-0 lh-sm">{advisor.full_name}</p>
                                  {waHref && (
                                    <a
                                      href={waHref}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="btn btn-secondary btn-sm w-100 d-inline-flex align-items-center justify-content-center gap-2"
                                    >
                                      <WhatsAppIcon size={15} />
                                      <span>WhatsApp</span>
                                    </a>
                                  )}
                                  {advisor.email && (
                                    <a
                                      href={`mailto:${advisor.email}`}
                                      className="btn btn-danger btn-sm w-100 d-inline-flex align-items-center justify-content-center gap-2"
                                    >
                                      <Mail size={15} />
                                      <span>Escríbeme</span>
                                    </a>
                                  )}
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </ScrollAnim>
            </div>
          </section>
            )
          }

          if (sec.key === 'process') {
            if (!data.process) return null
            return (
          <section key={sec.key} id="process" className="py-5" style={{ backgroundColor: '#faf9f6' }}>
            <div className="container py-lg-3">
              {(data.process.title || data.process.subtitle) && (
                <ScrollAnim animation="fade-up" className="text-center mb-4 mb-md-5">
                  {data.process.title && <h2 className="h2 fw-bold text-dark mb-2">{data.process.title}</h2>}
                  {data.process.subtitle && (
                    <p className="text-secondary mx-auto mb-0" style={{ maxWidth: '680px' }}>
                      {data.process.subtitle}
                    </p>
                  )}
                </ScrollAnim>
              )}

              {data.process.steps.length > 0 && (
                <div className="mx-auto d-flex flex-column gap-4 mt-3" style={{ maxWidth: '1076px' }}>
                  {data.process.steps.map((st, i) => (
                    <ScrollAnim
                      key={i}
                      animation="fade-up"
                      delay={0.08 * i}
                      className="card border-0 rounded-4 overflow-hidden shadow-sm lb-invest-step"
                      style={{ backgroundColor: '#f5f8fc' }}
                    >
                      {st.image && (
                        <div className="position-relative" style={{ height: '160px' }}>
                          <ImageWithSkeleton
                            src={st.image}
                            alt={st.title || ''}
                            className="w-100 h-100 object-fit-cover"
                            minHeight="160px"
                          />
                          <div
                            className="position-absolute rounded-circle bg-danger text-white d-flex align-items-center justify-content-center shadow"
                            style={{ bottom: '-24px', left: '24px', width: '48px', height: '48px', zIndex: 2 }}
                          >
                            <Presentation size={20} />
                          </div>
                        </div>
                      )}

                      <div className="card-body px-4 pt-4 pb-4 mt-2">
                        {st.title && <h3 className="card-title h5 fw-bold text-dark mb-2">{st.title}</h3>}
                        {st.description && (
                          <div
                            className="card-text small text-secondary mb-0"
                            dangerouslySetInnerHTML={{ __html: st.description }}
                          />
                        )}
                      </div>
                    </ScrollAnim>
                  ))}
                </div>
              )}
            </div>
          </section>
            )
          }

          if (sec.key === 'proyectos_invest' || sec.key === 'proyectos-invest') {
            return (
              <ProjectsCatalog
                key={sec.key}
                id="proyectos-invest"
                title={sec.title || ''}
                className={joinCssClasses('pt-5', sanitizeCssClass(sec.data?.section_class))}
                projects={investProjects}
                loading={projectsLoading}
                error={projectsError}
              />
            )
          }

          return <CmsSectionRenderer key={sec.key} section={sec} />
        })}
      </main>

      {/* ======================= INVEST ADVISORS MODAL ======================= */}
      <BsModal show={showAdvisorsModal} onHide={() => setShowAdvisorsModal(false)} labelledBy="lb-invest-advisors-title" dialogClassName="modal-dialog-centered modal-lg modal-dialog-scrollable" contentClassName="border-0 rounded-4 shadow-lg">
        <div className="modal-header border-0 pb-0 px-4 pt-4">
          <div>
            <p className="lb-invest-eyebrow mb-1">Leben Invest</p>
            <h2 id="lb-invest-advisors-title" className="modal-title h4 fw-bold text-dark">
              Elige tu asesor de inversión
            </h2>
          </div>
          <button
            type="button"
            className="btn-close"
            aria-label="Cerrar"
            onClick={() => setShowAdvisorsModal(false)}
          />
        </div>

        <div className="modal-body px-4 py-3">
          {advisorsLoading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-danger" role="status" />
              <p className="small text-secondary mt-3 mb-0">Cargando asesores Invest...</p>
            </div>
          ) : advisors.length === 0 ? (
            <div className="text-center py-4">
              <p className="text-secondary mb-3">
                En este momento no hay asesores Invest disponibles para contacto directo. Completa el formulario y
                te contactaremos a la brevedad.
              </p>
              <a
                href="#formulario"
                onClick={() => setShowAdvisorsModal(false)}
                className="btn btn-danger rounded-pill px-4 fw-semibold"
              >
                Ir al formulario
              </a>
            </div>
          ) : (
            <div className="row g-3">
              {advisors.map((advisor) => {
                const waHref = getAdvisorWhatsappHref(advisor)
                const avatarSrc = advisor.avatar_url ? resolveApiUrl(advisor.avatar_url) : ''
                return (
                  <div key={advisor.id} className="col-md-6">
                    <div className="card h-100 border rounded-3 shadow-sm p-3 d-flex flex-column justify-content-between">
                      <div className="d-flex align-items-center gap-3 mb-3">
                        {avatarSrc ? (
                          <img
                            src={avatarSrc}
                            alt={advisor.full_name}
                            width={56}
                            height={56}
                            className="rounded-circle object-fit-cover flex-shrink-0"
                          />
                        ) : (
                          <div
                            className="rounded-circle bg-dark text-white d-flex align-items-center justify-content-center fw-bold flex-shrink-0"
                            style={{ width: '56px', height: '56px' }}
                          >
                            {getInitials(advisor.full_name)}
                          </div>
                        )}
                        <div className="min-w-0">
                          <h3 className="h6 fw-bold text-dark mb-1 text-truncate">{advisor.full_name}</h3>
                          {advisor.email && (
                            <a
                              href={`mailto:${advisor.email}`}
                              className="small text-secondary text-decoration-none d-inline-flex align-items-center gap-1 text-truncate mw-100"
                            >
                              <Mail size={13} className="flex-shrink-0" />
                              <span className="text-truncate">{advisor.email}</span>
                            </a>
                          )}
                        </div>
                      </div>

                      {Array.isArray(advisor.proyectos) && advisor.proyectos.length > 0 && (
                        <div className="d-flex flex-wrap gap-1 mb-3">
                          {advisor.proyectos.map((p) => (
                            <span key={p.id} className="badge text-bg-light border text-secondary fw-normal">
                              {p.name}
                            </span>
                          ))}
                        </div>
                      )}

                      {waHref ? (
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-success btn-sm rounded-pill w-100 d-inline-flex align-items-center justify-content-center gap-2 fw-semibold"
                        >
                          <WhatsAppIcon size={16} />
                          <span>Hablar por WhatsApp</span>
                        </a>
                      ) : advisor.email ? (
                        <a
                          href={`mailto:${advisor.email}`}
                          className="btn btn-danger btn-sm rounded-pill w-100 fw-semibold"
                        >
                          Contactar por correo
                        </a>
                      ) : null}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </BsModal>

      <Footer />
    </div>
  )
}
