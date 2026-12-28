import { useRef, useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { footerContent } from '../../data/content.js'
import { slugAliases } from '../../data/staticPages.js'
import { apiFetch, CACHE_INVALIDATED_EVENT, registerCacheCleaner } from '../../lib/apiFetch.js'
import { hover } from '../icons/animated-icon.jsx'
import { MapPinIcon } from '../icons/map-pin.jsx'
import { ClockIcon } from '../icons/clock.jsx'
import { PhoneIcon } from '../icons/phone.jsx'
import { MailCheckIcon } from '../icons/mail-check.jsx'
import { FacebookIcon } from '../icons/facebook.jsx'
import { InstagramIcon } from '../icons/instagram.jsx'
import { LinkedinIcon } from '../icons/linkedin.jsx'
import { useBsTooltips } from '../../hooks/useBsTooltips.js'

const socialIcons = {
  facebook: FacebookIcon,
  instagram: InstagramIcon,
  linkedin: LinkedinIcon,
}

const FOOTER_CACHE_KEY = 'lb_nav_footer_v1'
let memFooterLinks = null

registerCacheCleaner(() => {
  memFooterLinks = null
})

function readFooterCache() {
  try {
    const raw = window.localStorage.getItem(FOOTER_CACHE_KEY)
    return raw ? JSON.parse(raw) : { corporate: null, legal: null }
  } catch {
    return { corporate: null, legal: null }
  }
}

function writeFooterCache(value) {
  try {
    window.localStorage.setItem(FOOTER_CACHE_KEY, JSON.stringify(value))
  } catch {
    // ignore storage quota / private mode
  }
}

export default function Footer() {
  const { legal, address, schedule, phone, email, social, socialLinks, copyright } = footerContent

  const location = useLocation()
  const currentPath = location.pathname.replace(/\/$/, '') || '/'

  const isLinkActive = (to) => {
    if (!to) return false
    const target = to.replace(/\/$/, '')
    if (currentPath === target) return true

    const cleanCurrent = currentPath.replace(/^\//, '')
    const cleanTarget = target.replace(/^\//, '')
    const resolvedCurrent = slugAliases[cleanCurrent] || cleanCurrent
    const resolvedTarget = slugAliases[cleanTarget] || cleanTarget

    if (resolvedCurrent && resolvedCurrent === resolvedTarget) return true
    if ((target === '/cookies' || target === '/politica-de-cookies') && (currentPath === '/cookies' || currentPath === '/politica-de-cookies')) return true

    return false
  }

  const mapRef = useRef(null)
  const clockRef = useRef(null)
  const phoneRef = useRef(null)
  const mailRef = useRef(null)
  const socialRefs = useRef([])

  useBsTooltips()

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${address.street}, ${address.city}`)}`
  const phoneLink = `tel:${phone.replace(/\D/g, '')}`

  const [initialFooter] = useState(() => (memFooterLinks ??= readFooterCache()))
  const [apiCorporate, setApiCorporate] = useState(initialFooter.corporate)
  const [apiLegal, setApiLegal] = useState(initialFooter.legal)

  useEffect(() => {
    let isMounted = true
    const mapItems = (items) => items.map((item) => ({
      label: item.label,
      to: item.url.startsWith('/') ? item.url : undefined,
      href: !item.url.startsWith('/') ? item.url : undefined,
      target: item.target && item.target !== '_self' ? item.target : undefined,
    }))

    const saveFooter = (next) => {
      const merged = { ...(memFooterLinks || {}), ...next }
      memFooterLinks = merged
      writeFooterCache(merged)
    }

    const fetchFooter = () => {
      apiFetch('/api/v1/menus')
        .then(({ data, error }) => {
          if (!isMounted) return
          if (!error && data && (data.footer_corporate || data.footer_legal)) {
            const next = {}
            if (Array.isArray(data.footer_corporate?.items) && data.footer_corporate.items.length > 0) {
              const corp = mapItems(data.footer_corporate.items)
              next.corporate = corp
              setApiCorporate(corp)
            }
            if (Array.isArray(data.footer_legal?.items) && data.footer_legal.items.length > 0) {
              const leg = mapItems(data.footer_legal.items)
              next.legal = leg
              setApiLegal(leg)
            }
            if (Object.keys(next).length > 0) saveFooter(next)
            return
          }
          // Fallback si el backend aún no expone /api/v1/menus
          apiFetch('/api/v1/menus/footer_corporate')
            .then(({ data: d, error: e }) => {
              if (!e && Array.isArray(d?.items) && d.items.length > 0 && isMounted) {
                const corp = mapItems(d.items)
                saveFooter({ corporate: corp })
                setApiCorporate(corp)
              }
            })
            .catch(() => { })
          apiFetch('/api/v1/menus/footer_legal')
            .then(({ data: d, error: e }) => {
              if (!e && Array.isArray(d?.items) && d.items.length > 0 && isMounted) {
                const leg = mapItems(d.items)
                saveFooter({ legal: leg })
                setApiLegal(leg)
              }
            })
            .catch(() => { })
        })
        .catch(() => { })
    }

    fetchFooter()
    window.addEventListener(CACHE_INVALIDATED_EVENT, fetchFooter)

    return () => {
      isMounted = false
      window.removeEventListener(CACHE_INVALIDATED_EVENT, fetchFooter)
    }
  }, [])

  const corporateLinks = apiCorporate || []
  const copyrightLinks = apiLegal || []

  return (
    <footer className="lb-footer container-fluid">
      <div className="container text-white pt-4">
        {/* Legal band */}
        <div className="py-2 py-md-3 px-3 px-md-5 mb-2 mb-md-3">
          <p className="mb-0 lh-lg lb-legal">{legal}</p>
        </div>

        {/* Main footer — 5 columns per Figma */}
        <div className="row g-4 px-3 px-md-5 py-3 py-md-4">
          {/* Col 1: Logo + badges */}
          <div className="col-12 col-md-3 d-flex flex-column gap-3">
            <div className="fs-2 fw-bold">
              <img src="/images/brand/leben_bptl_pro_new.svg" alt="Leben Grupo Inmobiliario" className="flex-shrink-0 img-logo img-fluid" fetchPriority="high" loading="lazy" decoding="async" />
            </div>
            <div className="d-flex gap-2">
              {social.map((s, i) => {
                const Ic = socialIcons[s] || FacebookIcon
                return (
                  <a
                    key={s}
                    href={socialLinks[s]}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s}
                    data-bs-toggle="tooltip"
                    data-bs-title={s}
                    className={`lb-badge lb-badge-${s} d-inline-flex flex-column align-items-center justify-content-center rounded border text-decoration-none`}
                    onMouseEnter={() => socialRefs.current[i]?.startAnimation()}
                    onMouseLeave={() => socialRefs.current[i]?.stopAnimation()}
                  >
                    <Ic ref={(el) => { socialRefs.current[i] = el }} size={20} className="lb-badge-icon" />
                    <span className="lb-badge-label d-none">{s}</span>
                  </a>
                )
              })}
            </div>
          </div>

          {/* Col 2: Address */}
          <div className="col-12 col-md-4 offset-md-1 d-flex flex-row align-items-start justify-content-between">
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-bs-toggle="tooltip"
              data-bs-title="Ver mapa"
              className="d-flex gap-2 align-items-center text-decoration-none"
              {...hover(mapRef)}
            >
              <MapPinIcon ref={mapRef} size={13} className="lb-footer-icon flex-shrink-0 d-inline-flex" />
              <div className="d-flex flex-column lb-contact">
                <span>{address.street}<br />{address.city}</span>
              </div>
            </a>
            <div className='lb-border-red me-4 d-none d-md-block' />
          </div>

          {/* Col 3: Contact */}
          <div className="col-12 col-md-4">
            <div className="d-flex gap-2 align-items-center mb-2" {...hover(clockRef)}>
              <ClockIcon ref={clockRef} size={13} className="lb-footer-icon flex-shrink-0 d-inline-flex" />
              <div className="d-flex flex-column lb-contact">
                <span>{schedule}</span>
              </div>
            </div>
            <a
              href={phoneLink}
              target="_blank"
              rel="noopener noreferrer"
              className="d-flex gap-2 align-items-center mb-2 text-decoration-none"
              {...hover(phoneRef)}
            >
              <PhoneIcon ref={phoneRef} size={13} className="lb-footer-icon flex-shrink-0 d-inline-flex" />
              <span className="lb-contact">{phone}</span>
            </a>
            <a
              href={`mailto:${email}`}
              className="d-flex gap-2 align-items-center text-decoration-none"
              {...hover(mailRef)}
            >
              <MailCheckIcon ref={mailRef} size={13} className="lb-footer-icon flex-shrink-0 d-inline-flex" />
              <span className="lb-contact">{email}</span>
            </a>
          </div>
        </div>

        {/* Información Corporativa */}
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-3 px-3 px-md-5 py-3 border-top border-secondary border-opacity-10 lb-corporate-strip text-center text-md-start">
          <div className="d-flex flex-wrap justify-content-center justify-content-md-start gap-4 ms-md-auto">
            {corporateLinks.map((link) =>
              link.to ? (
                <Link
                  key={link.label}
                  to={link.to}
                  className={`lb-footer-link ${isLinkActive(link.to) ? 'active' : ''}`}
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lb-footer-link"
                >
                  {link.label}
                </a>
              )
            )}
          </div>
        </div>

        {/* Copyright strip */}
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-3 px-3 px-md-5 py-3 border-top border-secondary border-opacity-10 lb-copyright-strip text-center text-md-start">
          <span className="lb-copyright">{copyright}</span>
          <div className="d-flex flex-wrap justify-content-center justify-content-md-start gap-3">
            {copyrightLinks.map((link) =>
              link.to ? (
                <Link
                  key={link.label}
                  to={link.to}
                  className={`lb-footer-link ${isLinkActive(link.to) ? 'active' : ''}`}
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lb-footer-link"
                >
                  {link.label}
                </a>
              )
            )}
          </div>
        </div>
      </div>
    </footer>
  )
}
