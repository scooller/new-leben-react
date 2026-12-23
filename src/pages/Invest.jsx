// ============================================================
// Invest Page — Figma "Invest" (node 2448:4)
// Texts loaded from CMS (/api/v1/pages/invest) with investData fallback
// ============================================================

import { useState, useEffect, useMemo } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Check, CheckCircle2, Presentation, Mail } from 'lucide-react'
import { useGsapAnimations } from '../hooks/useGsapAnimations.js'
import { useSeo } from '../hooks/useSeo.js'
import { usePageAssets, readCachedPage, writeCachedPage } from '../hooks/usePageAssets.js'
import Navbar from '../components/layout/Navbar.jsx'
import Footer from '../components/layout/Footer.jsx'
import HeroShell from '../components/sections/HeroShell.jsx'
import ProjectsCatalog from '../components/sections/ProjectsCatalog.jsx'
import ScrollAnim from '../components/ScrollAnim.jsx'
import Turnstile from '../components/common/Turnstile.jsx'
import { WhatsAppIcon } from '../components/icons/whatsapp.jsx'
import { investData as fallbackData } from '../data/invest.js'
import { apiFetch, resolveApiUrl } from '../lib/apiFetch.js'
import { formatComuna, sortProjectsByCustomOrder } from '../lib/projectUtils.js'
import { formatRut, validateRut, formatPhone, validatePhone, validateEmail } from '../lib/chileUtils.js'
import BsModal from '../components/common/BsModal.jsx'

gsap.registerPlugin(ScrollTrigger)

const cleanHtml = (html) => {
  if (!html || typeof html !== 'string') return null
  const text = html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim()
  return text ? html : null
}

const isInvestProject = (p) => {
  const tipos = Array.isArray(p?.tipo) ? p.tipo : typeof p?.tipo === 'string' ? [p.tipo] : []
  return tipos.some((t) => String(t).trim().toLowerCase() === 'invest')
}

function ImageWithSkeleton({ src, alt, className = '', style, minHeight = '320px', dark = false }) {
  const [loadedSrc, setLoadedSrc] = useState(null)
  const isLoaded = Boolean(src) && loadedSrc === src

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
      {src && (
        <img
          src={src}
          alt={alt}
          className={className}
          style={{ ...style, opacity: isLoaded ? 1 : 0, transition: 'opacity 0.25s ease' }}
          onLoad={() => setLoadedSrc(src)}
          onError={() => setLoadedSrc(src)}
        />
      )}
    </div>
  )
}

function mergeInvestContent(apiPage, pageLoaded) {
  if (!apiPage || !Array.isArray(apiPage.sections)) {
    return {
      ...fallbackData,
      hero: {
        ...fallbackData.hero,
        backgroundImage: pageLoaded ? fallbackData.hero.backgroundImage : null,
      },
      valueProp: {
        ...fallbackData.valueProp,
        image: pageLoaded ? fallbackData.valueProp.image : null,
      },
      advisory: {
        ...fallbackData.advisory,
        image: pageLoaded ? fallbackData.advisory.image : null,
      },
      smartBanner: {
        ...fallbackData.smartBanner,
        image: pageLoaded ? fallbackData.smartBanner.image : null,
      },
      process: {
        ...fallbackData.process,
        steps: fallbackData.process.steps.map((s) => ({
          ...s,
          image: pageLoaded ? s.image : null,
        })),
      },
    }
  }

  const byKey = Object.fromEntries(
    apiPage.sections.filter((s) => s.is_active !== false).map((s) => [s.key, s])
  )

  const heroSec = byKey.hero
  const statsItems = byKey.stats?.data?.items
  const vpSec = byKey.value_prop
  const vpItems = vpSec?.data?.items
  const formSec = byKey.lead_form
  const advSec = byKey.advisory
  const advItems = advSec?.data?.items
  const smartSec = byKey.smart_banner
  const procSec = byKey.process
  const procItems = procSec?.data?.items

  const heroContent = cleanHtml(heroSec?.content)
  const vpContent = cleanHtml(vpSec?.content)
  const advContent = cleanHtml(advSec?.content)
  const smartContent = cleanHtml(smartSec?.content)

  const resolveImg = (apiUrl, fallbackUrl) => {
    if (!pageLoaded) return null
    return apiUrl ? resolveApiUrl(apiUrl) : fallbackUrl
  }

  return {
    hero: {
      title: heroSec?.title || fallbackData.hero.title,
      titleItalic: heroSec?.subtitle && heroSec.subtitle !== fallbackData.hero.subtitle
        ? heroSec.subtitle
        : fallbackData.hero.titleItalic,
      contentHtml: heroContent,
      subtitle: fallbackData.hero.subtitle,
      ctaText: heroSec?.data?.cta_text || fallbackData.hero.ctaText,
      ctaHref: heroSec?.data?.cta_href || fallbackData.hero.ctaHref,
      secondaryCtaText: fallbackData.hero.secondaryCtaText,
      secondaryCtaHref: fallbackData.hero.secondaryCtaHref,
      backgroundImage: resolveImg(apiPage.hero?.image_url, fallbackData.hero.backgroundImage),
      mobileBackgroundImage: apiPage.hero?.mobile_image_url ? resolveImg(apiPage.hero.mobile_image_url, null) : null,
      videoUrl: apiPage.hero?.video_url ? resolveImg(apiPage.hero.video_url, null) : null,
    },
    stats: Array.isArray(statsItems) && statsItems.length > 0 ? statsItems : fallbackData.stats,
    valueProp: {
      eyebrow: vpSec?.eyebrow || fallbackData.valueProp.eyebrow,
      title: vpSec?.title || fallbackData.valueProp.title,
      contentHtml: vpContent,
      description: vpSec?.subtitle || fallbackData.valueProp.description,
      prompt: fallbackData.valueProp.prompt,
      image: resolveImg(vpSec?.data?.image_url, fallbackData.valueProp.image),
      items: Array.isArray(vpItems) && vpItems.length > 0 ? vpItems : fallbackData.valueProp.items,
    },
    leadForm: {
      ...fallbackData.leadForm,
      title: formSec?.title || fallbackData.leadForm.title,
      subtitle: formSec?.subtitle || fallbackData.leadForm.subtitle,
      submitText: formSec?.data?.cta_text || fallbackData.leadForm.submitText,
    },
    advisory: {
      eyebrow: advSec?.eyebrow || fallbackData.advisory.eyebrow,
      title: advSec?.title || fallbackData.advisory.title,
      contentHtml: advContent,
      description: advSec?.subtitle || fallbackData.advisory.description,
      image: resolveImg(advSec?.data?.image_url, fallbackData.advisory.image),
      cards: Array.isArray(advItems) && advItems.length > 0 ? advItems : fallbackData.advisory.cards,
    },
    smartBanner: {
      eyebrow: smartSec?.eyebrow || fallbackData.smartBanner.eyebrow,
      title: smartSec?.title || fallbackData.smartBanner.title,
      contentHtml: smartContent,
      disclaimer: fallbackData.smartBanner.disclaimer,
      description: smartSec?.subtitle || fallbackData.smartBanner.description,
      ctaText: smartSec?.data?.cta_text || fallbackData.smartBanner.ctaText,
      image: resolveImg(smartSec?.data?.image_url, fallbackData.smartBanner.image),
    },
    process: {
      title: procSec?.title || fallbackData.process.title,
      subtitle: procSec?.subtitle || fallbackData.process.subtitle,
      steps:
        Array.isArray(procItems) && procItems.length > 0
          ? procItems.map((item, i) => ({
            ...item,
            image: resolveImg(item.image_url, fallbackData.process.steps[i]?.image || null),
          }))
          : fallbackData.process.steps.map((s) => ({
            ...s,
            image: pageLoaded ? s.image : null,
          })),
    },
  }
}

export default function Invest() {
  useGsapAnimations()

  const [apiPage, setApiPage] = useState(() => readCachedPage('invest'))
  const [pageLoaded, setPageLoaded] = useState(() => Boolean(readCachedPage('invest')))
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
  usePageAssets(apiPage)

  useSeo({
    title: apiPage?.seo?.title || 'Inversión Inmobiliaria y Departamentos con Rentabilidad | Inmobiliaria Leben',
    description:
      apiPage?.seo?.description ||
      'Asesoría especializada para inversionistas. Rentabiliza tu patrimonio con departamentos de alta demanda y plusvalía en el sur de Chile y Santiago.',
    canonical: '/invest',
  })

  useEffect(() => {
    let cancelled = false

    apiFetch('/api/v1/pages/invest').then(({ data: pageData, error }) => {
      if (cancelled) return
      if (!error && pageData) {
        writeCachedPage('invest', pageData)
        setApiPage(pageData)
      }
      setPageLoaded(true)
    })

    apiFetch('/api/v1/proyectos?perPage=100&campos=id,name,slug,comuna,tipo,sort_order').then(({ data: rows, error }) => {
      if (!cancelled && !error && Array.isArray(rows)) {
        setApiProjects(rows)
      }
    })

    apiFetch('/api/v1/proyectos?tipo=invest&perPage=100').then(({ data: rows, error }) => {
      if (cancelled) return
      if (!error && Array.isArray(rows)) {
        setInvestProjects(rows)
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

  useEffect(() => {
    const ctx = gsap.context(() => {
      const heroImg = document.querySelector('.lb-invest-hero__bg img')
      if (heroImg) {
        gsap.fromTo(
          heroImg,
          { yPercent: -6, scale: 1.06 },
          {
            yPercent: 6,
            ease: 'none',
            scrollTrigger: {
              trigger: '.lb-invest-hero',
              start: 'top top',
              end: 'bottom top',
              scrub: 1,
            },
          }
        )
      }
    })
    return () => ctx.revert()
  }, [])

  const openAdvisorsModal = async () => {
    setShowAdvisorsModal(true)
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
          className="lb-invest-hero position-relative d-flex align-items-center overflow-hidden"
          video={data.hero.videoUrl || undefined}
          image={data.hero.backgroundImage}
          mobileImage={data.hero.mobileBackgroundImage || undefined}
          bgWrapClassName="lb-invest-hero__bg"
          overlayClassName="lb-invest-hero__overlay"
        >
          <div className="container position-relative z-2">
            <div style={{ maxWidth: '720px' }}>
              <ScrollAnim animation="fade-up" delay={0.1}>
                <h1 className="display-3 fw-bold text-white mb-2 lh-sm">
                  <span className="d-block">{data.hero.title}</span>
                  {data.hero.titleItalic && (
                    <span className="d-block fst-italic fw-normal fs-1">{data.hero.titleItalic}</span>
                  )}
                </h1>
              </ScrollAnim>

              <ScrollAnim animation="fade-up" delay={0.2}>
                {data.hero.contentHtml ? (
                  <div
                    className="text-white text-opacity-75 mb-4"
                    style={{ maxWidth: '520px' }}
                    dangerouslySetInnerHTML={{ __html: data.hero.contentHtml }}
                  />
                ) : (
                  <p className="text-white text-opacity-75 mb-4" style={{ whiteSpace: 'pre-line', maxWidth: '520px' }}>
                    {data.hero.subtitle}
                  </p>
                )}
              </ScrollAnim>

              <ScrollAnim animation="fade-up" delay={0.3}>
                <div className="d-flex flex-column align-items-start gap-3">
                  <a href={data.hero.ctaHref} className="btn btn-danger fw-semibold px-4 py-2 rounded-3 shadow-sm">
                    {data.hero.ctaText}
                  </a>
                  {data.hero.secondaryCtaText && (
                    <a
                      href={data.hero.secondaryCtaHref}
                      className="text-white fw-semibold small text-decoration-none"
                    >
                      {data.hero.secondaryCtaText}
                    </a>
                  )}
                </div>
              </ScrollAnim>
            </div>
          </div>
        </HeroShell>

        {/* ======================= STATS STRIP ======================= */}
        <section className="py-5 bg-white">
          <div className="container">
            <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4 text-center align-items-start">
              {data.stats.map((stat, i) => (
                <div key={i} className="col">
                  <ScrollAnim animation="fade-up" delay={0.06 * i}>
                    {stat.eyebrow && <p className="lb-invest-eyebrow mb-2">{stat.eyebrow}</p>}
                    <p className="h3 fw-bold text-dark lh-sm mb-1">{stat.title}</p>
                    {stat.footnote && <p className="small text-secondary mb-0">{stat.footnote}</p>}
                  </ScrollAnim>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ======================= VALUE PROP ======================= */}
        <section className="py-4 py-md-5 bg-white" id="oportunidad">
          <div className="container py-lg-4">
            <div className="row align-items-center g-5">
              <div className="col-lg-6">
                <ScrollAnim animation="fade-up">
                  <p className="lb-invest-eyebrow">{data.valueProp.eyebrow}</p>
                  <h2
                    className="h2 fw-semibold text-dark mb-3"
                    dangerouslySetInnerHTML={{ __html: data.valueProp.title }}
                  />
                  {data.valueProp.contentHtml ? (
                    <div
                      className="text-secondary mb-4"
                      dangerouslySetInnerHTML={{ __html: data.valueProp.contentHtml }}
                    />
                  ) : (
                    <>
                      <p className="text-secondary mb-3">{data.valueProp.description}</p>
                      <p className="fw-semibold text-dark mb-4">{data.valueProp.prompt}</p>
                    </>
                  )}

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
                </ScrollAnim>
              </div>

              <div className="col-lg-6">
                <ScrollAnim animation="fade-up" delay={0.15} className="rounded-4 overflow-hidden shadow-sm">
                  <ImageWithSkeleton
                    src={data.valueProp.image}
                    alt="Oportunidad Única"
                    className="img-fluid w-100 d-block"
                    minHeight="360px"
                  />
                </ScrollAnim>
              </div>
            </div>
          </div>
        </section>

        {/* ======================= LEAD FORM (FULL-WIDTH DARK) ======================= */}
        <section className="py-5 bg-dark text-white" id="formulario">
          <div className="container py-lg-2">
            <ScrollAnim animation="fade-up">
              <div className="text-center mb-4">
                <h2 className="h2 fw-bold text-white mb-2">{data.leadForm.title}</h2>
                <p className="text-secondary mb-0">{data.leadForm.subtitle}</p>
              </div>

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
                      className="btn btn-danger w-100 fw-bold py-2 rounded-2 shadow-sm"
                    >
                      {formSubmitting ? 'Enviando...' : data.leadForm.submitText}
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

        {/* ======================= EXPERT ADVISORY ======================= */}
        <section className="py-5 bg-white">
          <div className="container py-lg-4">
            <div className="row align-items-center g-5">
              <div className="col-lg-6">
                <ScrollAnim animation="fade-up" className="rounded-4 overflow-hidden shadow-sm">
                  <ImageWithSkeleton
                    src={data.advisory.image}
                    alt="Asesoría experta"
                    className="img-fluid w-100 d-block"
                    style={{ minHeight: '440px', objectFit: 'cover' }}
                    minHeight="440px"
                  />
                </ScrollAnim>
              </div>

              <div className="col-lg-6">
                <ScrollAnim animation="fade-up" delay={0.15}>
                  <p className="lb-invest-eyebrow">{data.advisory.eyebrow}</p>
                  <h2 className="h2 fw-semibold text-dark mb-3">{data.advisory.title}</h2>
                  {data.advisory.contentHtml ? (
                    <div
                      className="text-secondary mb-4"
                      dangerouslySetInnerHTML={{ __html: data.advisory.contentHtml }}
                    />
                  ) : (
                    <p className="text-secondary mb-4">{data.advisory.description}</p>
                  )}

                  <div className="d-flex flex-column gap-3">
                    {data.advisory.cards.map((c, i) => (
                      <div key={i} className="d-flex align-items-start gap-3">
                        <div className="text-success flex-shrink-0 mt-1">
                          <CheckCircle2 size={18} strokeWidth={2.5} />
                        </div>
                        <div>
                          <h3 className="h6 fw-semibold text-dark mb-1">{c.title}</h3>
                          <div
                            className="small text-muted mb-0"
                            dangerouslySetInnerHTML={{ __html: c.description || '' }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollAnim>
              </div>
            </div>
          </div>
        </section>

        {/* ======================= SMART SECTION (DARK CTA) ======================= */}
        <section className="text-white p-0 overflow-hidden" style={{ backgroundColor: '#141414' }}>
          <div className="container-fluid px-0">
            <ScrollAnim animation="fade-up" className="row g-0 align-items-stretch">
              <div className="col-lg-5">
                <div className="h-100" style={{ minHeight: '420px', maxHeight: '515px', overflow: 'hidden' }}>
                  <ImageWithSkeleton
                    src={data.smartBanner.image}
                    alt="Tranquilidad Total"
                    className="w-100 h-100 object-fit-cover"
                    minHeight="420px"
                    dark
                  />
                </div>
              </div>

              <div className="col-lg-7 d-flex align-items-center">
                <div className="p-4 p-md-5 w-100" style={{ maxWidth: '720px' }}>
                  <p className="lb-invest-eyebrow">{data.smartBanner.eyebrow}</p>
                  <h2
                    className="display-6 fw-medium text-white mb-3"
                    dangerouslySetInnerHTML={{ __html: data.smartBanner.title }}
                  />
                  {data.smartBanner.contentHtml ? (
                    <div
                      className="text-white text-opacity-75 mb-4"
                      dangerouslySetInnerHTML={{ __html: data.smartBanner.contentHtml }}
                    />
                  ) : (
                    <>
                      <p className="small text-white text-opacity-75 mb-3" style={{ fontSize: '0.75rem' }}>
                        {data.smartBanner.disclaimer}
                      </p>
                      <p className="text-white text-opacity-75 mb-4">{data.smartBanner.description}</p>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={openAdvisorsModal}
                    className="btn btn-danger rounded-pill px-4 py-3 fw-semibold text-uppercase w-100"
                  >
                    {data.smartBanner.ctaText}
                  </button>
                </div>
              </div>
            </ScrollAnim>
          </div>
        </section>

        {/* ======================= INVESTMENT PROCESS (3 STACKED CARDS) ======================= */}
        <section className="py-5" style={{ backgroundColor: '#faf9f6' }}>
          <div className="container py-lg-3">
            <ScrollAnim animation="fade-up" className="text-center mb-4 mb-md-5">
              <h2 className="h2 fw-bold text-dark mb-2">{data.process.title}</h2>
              <p className="text-secondary mx-auto mb-0" style={{ maxWidth: '680px' }}>
                {data.process.subtitle}
              </p>
            </ScrollAnim>

            <div className="mx-auto d-flex flex-column gap-4 mt-3" style={{ maxWidth: '1076px' }}>
              {data.process.steps.map((st, i) => (
                <ScrollAnim
                  key={i}
                  animation="fade-up"
                  delay={0.08 * i}
                  className="card border-0 rounded-4 overflow-hidden shadow-sm lb-invest-step"
                  style={{ backgroundColor: '#f5f8fc' }}
                >
                  <div className="position-relative" style={{ height: '160px' }}>
                    <ImageWithSkeleton
                      src={st.image}
                      alt={st.title}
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

                  <div className="card-body px-4 pt-4 pb-4 mt-2">
                    <h3 className="card-title h5 fw-bold text-dark mb-2">{st.title}</h3>
                    <div
                      className="card-text small text-secondary mb-0"
                      dangerouslySetInnerHTML={{ __html: st.description || '' }}
                    />
                  </div>
                </ScrollAnim>
              ))}
            </div>
          </div>
        </section>

        {/* ======================= INVEST PROJECTS CATALOG ======================= */}
        <ProjectsCatalog
          id="proyectos-invest"
          className="pt-5"
          projects={investProjects}
          loading={projectsLoading}
          error={projectsError}
        />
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
