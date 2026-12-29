import { useState, useEffect, useMemo } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation } from 'react-router-dom'
import Offcanvas from 'bootstrap/js/dist/offcanvas'
import { images } from '../../data/content.js'
import { apiFetch, CACHE_INVALIDATED_EVENT, registerCacheCleaner } from '../../lib/apiFetch.js'

/** Render a link from {label, to?, href?, route?, featured?, highlight?, active?, className?, variant?, badge?} config */
function Navlink({ link, className }) {
  const location = useLocation()
  const to = link.to || link.route
  const isDropdown = className?.includes('lb-dropdown-link')

  // Check if current route matches this link
  let isActive = false
  if (to) {
    const [path, hash] = to.split('#')
    if (hash) {
      isActive = location.pathname === path && location.hash === `#${hash}`
    } else if (path === '/') {
      isActive = location.pathname === '/'
    } else {
      isActive = location.pathname === path || location.pathname.startsWith(`${path}/`)
    }
  }

  const isFeatured = Boolean(
    link.featured ||
    link.highlight ||
    link.variant === 'primary' ||
    link.className?.includes('btn'),
  )

  const extraClasses = []
  if (isFeatured) {
    extraClasses.push(isDropdown ? 'lb-dropdown-link--featured' : 'lb-nav-link--featured btn btn-primary')
  }
  if (isActive) {
    extraClasses.push('active')
  }
  if (link.className) {
    extraClasses.push(link.className)
  }

  const fullClass = [className, ...extraClasses].filter(Boolean).join(' ')

  const content = (
    <>
      <span>{link.label}</span>
      {link.badge && (
        <span className={isDropdown ? 'lb-dropdown-badge' : 'lb-nav-badge'}>
          {link.badge}
        </span>
      )}
    </>
  )

  const target = link.target || (link.href?.startsWith('http') ? '_blank' : undefined)
  const rel = target === '_blank' ? 'noopener' : undefined

  const handleClick = (e) => {
    if (to && to.includes('#')) {
      const [path, hash] = to.split('#')
      if (location.pathname === path || (!path && hash)) {
        e.preventDefault()
        if (hash === 'cotizador-gral') {
          window.scrollTo({ top: 0, behavior: 'smooth' })
        } else {
          const el = document.getElementById(hash)
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }
        }
        window.history.pushState(null, '', `${path || location.pathname}#${hash}`)
      }
    }
  }

  return to
    ? <Link to={to} className={fullClass} onClick={handleClick}>{content}</Link>
    : <a href={link.href} target={target} rel={rel} className={fullClass}>{content}</a>
}

function formatLink(item) {
  return {
    label: item.label,
    to: item.url?.startsWith('/') ? item.url : undefined,
    href: item.url && !item.url.startsWith('/') ? item.url : undefined,
    featured: item.is_featured,
    class: item.is_featured ? 'btn-highlight' : undefined,
    target: item.target && item.target !== '_self' ? item.target : undefined,
    badge: item.badge || undefined,
  }
}

/** Links dinámicos por página — aparecen después del separador */
const pageLinksMap = {
  '/invest': [
    { label: 'Oportunidad', href: '#oportunidad' },
    { label: 'Formulario', href: '#formulario' },
    { label: 'Proyectos', href: '#proyectos' },
    { label: 'Preguntas frecuentes', href: '#faq' },
  ],
  '/brokers': [
    { label: 'Beneficios', href: '#beneficios' },
    { label: 'Categorías', href: '#categorias' },
    { label: 'Registro', href: '#registro' },
    { label: 'Eventos', href: '#eventos' },
    { label: 'Alianzas', href: '#alianzas' },
  ],
  '/cotizador': [
    { label: 'Cotizador', href: '#cotizador' },
    { label: 'Proyectos destacados', href: '#proyectos' },
  ],
  '/inn-test': [
    { label: 'Proyecto', href: '#proyecto' },
    { label: 'Equipamiento', href: '#departamentos' },
    { label: 'Cotizador', href: '#cotizador', featured: true, active: true },
    { label: 'Espacios', href: '#espacios' },
    { label: 'Ubicación', href: '#ubicacion' },
    { label: 'Interiorismo', href: '#interiorismo' },
    { label: 'Contacto', href: '#contacto' },
  ],
}

/** Coincidir path con prefijo para detectar página actual */
function getPageLinks(pathname) {
  // Rutas estáticas exactas
  if (pageLinksMap[pathname]) return pageLinksMap[pathname]
  // Detalle de proyecto: /proyectos/inn
  if (pathname.startsWith('/proyectos/inn')) {
    return [
      { label: 'Proyecto', href: '#proyecto' },
      { label: 'Equipamiento', href: '#departamentos' },
      { label: 'Cotizador', href: '#cotizador', featured: true, active: true },
      { label: 'Espacios', href: '#espacios' },
      { label: 'Ubicación', href: '#ubicacion' },
      { label: 'Interiorismo', href: '#interiorismo' },
      { label: 'Contacto', href: '#contacto' },
    ]
  }
  return []
}

const MENU_MAIN_KEY = 'lb_nav_main_v1'
const MENU_DROPDOWN_KEY = 'lb_nav_dropdown_v1'
let memMainLinks = null
let memDropdownData = null

registerCacheCleaner(() => {
  memMainLinks = null
  memDropdownData = null
})

function readMenuCache(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function writeMenuCache(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // ignore quota/private mode
  }
}

export default function Navbar({ className = '', solid = false, mobileCotizarLink = null }) {
  const [scrolled, setScrolled] = useState(false)
  const [apiMainLinks, setApiMainLinks] = useState(() => (memMainLinks ??= readMenuCache(MENU_MAIN_KEY, [])))
  const [dropdownData, setDropdownData] = useState(() => (memDropdownData ??= readMenuCache(MENU_DROPDOWN_KEY, { flat: [], groups: [] })))
  const location = useLocation()
  const pageLinks = getPageLinks(location.pathname)

  useEffect(() => {
    let isMounted = true

    const applyMain = (items) => {
      if (!Array.isArray(items) || !items.length || !isMounted) return
      const formatted = items.map(formatLink)
      memMainLinks = formatted
      writeMenuCache(MENU_MAIN_KEY, formatted)
      setApiMainLinks(formatted)
    }

    const applyDropdown = (items) => {
      if (!Array.isArray(items) || !items.length || !isMounted) return
      const flat = []
      const groups = []
      items.forEach((item) => {
        if (item.children && Array.isArray(item.children) && item.children.length > 0) {
          groups.push({ title: item.label, items: item.children.map(formatLink) })
        } else {
          flat.push(formatLink(item))
        }
      })
      const next = { flat, groups }
      memDropdownData = next
      writeMenuCache(MENU_DROPDOWN_KEY, next)
      setDropdownData(next)
    }

    const fetchMenus = () => {
      apiFetch('/api/v1/menus')
        .then(({ data, error }) => {
          if (!error && data && (data.header_main || data.header_dropdown)) {
            applyMain(data.header_main?.items)
            applyDropdown(data.header_dropdown?.items)
            return
          }
          // Fallback si el backend aún no expone /api/v1/menus
          apiFetch('/api/v1/menus/header_main').then(({ data: d, error: e }) => !e && applyMain(d?.items)).catch(() => { })
          apiFetch('/api/v1/menus/header_dropdown').then(({ data: d, error: e }) => !e && applyDropdown(d?.items)).catch(() => { })
        })
        .catch(() => { })
    }

    fetchMenus()
    window.addEventListener(CACHE_INVALIDATED_EVENT, fetchMenus)

    return () => {
      isMounted = false
      window.removeEventListener(CACHE_INVALIDATED_EVENT, fetchMenus)
    }
  }, [])

  const mainLinks = apiMainLinks
  const mainMobileLinks = useMemo(() => {
    const cotizar = mainLinks.find(
      (l) => l.to === '/cotizador' || /cotizar/i.test(l.label || '')
    )
    const base = cotizar || { label: 'Cotizar', to: '/cotizador', featured: true }
    if (mobileCotizarLink) {
      return [{ ...base, to: undefined, href: undefined, target: undefined, ...mobileCotizarLink }]
    }
    return [base]
  }, [mainLinks, mobileCotizarLink])
  const menuLinks = dropdownData.flat
  const menuGroups = dropdownData.groups

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const el = document.getElementById('lbMobileNav')
    if (el) Offcanvas.getInstance(el)?.hide()
  }, [location.pathname, location.hash])

  return (
    <>
      <nav className={`lb-navbar position-fixed top-0 start-0 end-0${scrolled ? ' lb-navbar-scrolled' : ''}${solid ? ' lb-navbar--solid' : ''}${className ? ` ${className}` : ''}`} style={{ zIndex: 90 }}>
        <div className="container d-flex align-items-center justify-content-between gx-5 gx-md-auto">
          {/* Logo group */}
          <Link className="lb-navbar__logo d-flex align-items-center gap-2 text-decoration-none" to="/">
            <img src={images.logoIcon} alt="" width="23" height="22" className="flex-shrink-0" fetchPriority="high" />
            <img src={images.logoText} alt="iLeben" height="22" className="flex-shrink-0" fetchPriority="high" />
            <span className="lb-nav-separator d-none d-md-block" />
            <span className="d-none d-md-flex align-items-baseline gap-1 lh-1">
              <img src={images.logoBest} alt="iLeben" height="40" className="flex-shrink-0" fetchPriority="high" />
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="lb-navbar__links d-none d-lg-flex align-items-center gap-2 ms-auto">
            {mainLinks.map((link) =>
              <Navlink key={link.label} link={link} className={`lb-nav-link text-decoration-none ${link.class ? link.class : ''}`} />,
            )}
          </div>

          {/* Mobile nav */}
          <div className="lb-navbar__links-mobile d-lg-none d-flex align-items-center gap-2 ms-auto">
            {mainMobileLinks.map((link) =>
              <Navlink key={link.label} link={link} className="lb-nav-link text-decoration-none" />,
            )}
          </div>

          {/* Right side */}
          <div className="d-flex align-items-center gap-3">
            {/* Mobile offcanvas trigger (< lg) */}
            <button
              type="button"
              className="btn lb-hamburger d-lg-none"
              data-bs-toggle="offcanvas"
              data-bs-target="#lbMobileNav"
              aria-controls="lbMobileNav"
              aria-label="Abrir menú de navegación"
            >
              <span className="lb-burger-line" />
              <span className="lb-burger-line" />
              <span className="lb-burger-line" />
            </button>

            {/* Desktop hamburger dropdown (>= lg) — Bootstrap native */}
            <div className="dropdown d-none d-lg-block">
              <button
                className="btn btn-sm lb-hamburger dropdown-toggle"
                data-bs-toggle="dropdown"
                data-bs-auto-close="true"
                aria-label="Menu"
              >
                <span className="lb-burger-line" />
                <span className="lb-burger-line" />
                <span className="lb-burger-line" />
              </button>

              <div className="dropdown-menu lb-dropdown end-0 rounded-3 shadow overflow-hidden">
                {/* Flat links */}
                {menuLinks.map((link) =>
                  <Navlink key={link.label} link={link} className="lb-dropdown-link dropdown-item text-decoration-none" />,
                )}
                <hr className="lb-dropdown-divider my-1" />
                {/* Grouped links with sub-headers */}
                {menuGroups.map((group) => (
                  <div key={group.title} className="lb-dropdown-group">
                    <span className="lb-dropdown-header-text">{group.title}</span>
                    {group.items.map((link) =>
                      <Navlink key={link.label} link={link} className="lb-dropdown-link dropdown-item text-decoration-none" />,
                    )}
                  </div>
                ))}
                {/* Dynamic page links under Navegación */}
                {pageLinks.length > 0 && (
                  <div className="lb-dropdown-group">
                    <span className="lb-dropdown-header-text">Navegación</span>
                    {pageLinks.map((link) =>
                      <Navlink key={link.label} link={link} className="lb-dropdown-link dropdown-item text-decoration-none" />,
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>
      {typeof document !== 'undefined' && createPortal(
        <div className="offcanvas offcanvas-end d-lg-none" tabIndex="-1" id="lbMobileNav" aria-labelledby="lbMobileNavLabel">
          <div className="offcanvas-header border-bottom">
            <span id="lbMobileNavLabel" className="fw-bold">Menú</span>
            <button type="button" className="btn-close" data-bs-dismiss="offcanvas" aria-label="Cerrar menú" />
          </div>
          <div className="offcanvas-body d-flex flex-column gap-1 py-3">
            {mainLinks.map((link) => (
              <div key={link.label} data-bs-dismiss="offcanvas">
                <Navlink link={link} className={`lb-dropdown-link dropdown-item py-2 text-decoration-none ${link.class ? link.class : ''}`} />
              </div>
            ))}
            {mainLinks.length > 0 && <hr className="lb-dropdown-divider my-2" />}
            {menuLinks.map((link) => (
              <div key={link.label} data-bs-dismiss="offcanvas">
                <Navlink link={link} className="lb-dropdown-link dropdown-item py-2 text-decoration-none" />
              </div>
            ))}
            {menuLinks.length > 0 && <hr className="lb-dropdown-divider my-2" />}
            {menuGroups.map((group) => (
              <div key={group.title} className="lb-dropdown-group">
                <span className="lb-dropdown-header-text">{group.title}</span>
                {group.items.map((link) => (
                  <div key={link.label} data-bs-dismiss="offcanvas">
                    <Navlink link={link} className="lb-dropdown-link dropdown-item py-2 text-decoration-none" />
                  </div>
                ))}
              </div>
            ))}
            {pageLinks.length > 0 && (
              <div className="lb-dropdown-group">
                <span className="lb-dropdown-header-text">Navegación</span>
                {pageLinks.map((link) => (
                  <div key={link.label} data-bs-dismiss="offcanvas">
                    <Navlink link={link} className="lb-dropdown-link dropdown-item py-2 text-decoration-none" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>,
        document.body
      )}
    </>
  )
}
