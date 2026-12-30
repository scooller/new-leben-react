import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { CACHE_INVALIDATED_EVENT } from '../../lib/apiFetch.js'

// ============================================================
// HeroShell — estructura común de todos los heroes:
// <section> + fondo (imagen o video) + overlay + contenido.
// Usa utilidades nativas de Bootstrap para posicionamiento,
// tamaño y object-fit; cada página solo aporta estilos propios.
// Cachea en localStorage el último medio cargado para pintarlo
// de inmediato y no parpadear mientras carga la nueva imagen.
// ============================================================

// const PARALLAX_MEDIA_STYLE = { top: '-20%', bottom: '-20%', height: '140%', willChange: 'transform' }
const PARALLAX_MEDIA_STYLE = { top: '-3%', height: '101%', willChange: 'transform' }
const HERO_CACHE_PREFIX = 'lb_hero_cache:'

function readHeroCache(key) {
  if (!key || typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(`${HERO_CACHE_PREFIX}${key}`)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function writeHeroCache(key, value) {
  if (!key || typeof window === 'undefined') return
  try {
    window.localStorage.setItem(`${HERO_CACHE_PREFIX}${key}`, JSON.stringify(value))
  } catch {
    // ignore storage quota / private mode errors
  }
}

function useCachedHeroUrl(nextUrl, cachedUrl, resetKey, onLoaded) {
  const [shown, setShown] = useState(cachedUrl || nextUrl || null)

  useEffect(() => {
    setShown(cachedUrl || nextUrl || null)
  }, [cachedUrl, resetKey]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!nextUrl || nextUrl === shown) return undefined
    if (!shown) {
      setShown(nextUrl)
      onLoaded?.(nextUrl)
      return undefined
    }
    let cancelled = false
    const img = new window.Image()
    img.onload = () => {
      if (cancelled) return
      setShown(nextUrl)
      onLoaded?.(nextUrl)
    }
    img.src = nextUrl
    return () => {
      cancelled = true
    }
  }, [nextUrl, shown, onLoaded])

  return shown
}

export default function HeroShell({
  className = '',
  video,                       // src de video (si hay, usa video; si no, image)
  poster,
  image,
  mobileImage,
  cacheKey,                    // opcional; por defecto usa window.location.pathname
  bgWrapClassName = '',
  bgClassName = '',
  overlayClassName = '',
  parallax = false,
  children,
  ...rest
}) {
  const sectionRef = useRef(null)
  const mediaRef = useRef(null)
  const resolvedCacheKey = cacheKey || (typeof window !== 'undefined' ? window.location.pathname : null)
  const cached = useRef(readHeroCache(resolvedCacheKey))
  const lastKeyRef = useRef(resolvedCacheKey)
  if (lastKeyRef.current !== resolvedCacheKey) {
    lastKeyRef.current = resolvedCacheKey
    cached.current = readHeroCache(resolvedCacheKey)
  }

  const persistField = useRef((field, value) => {
    if (!lastKeyRef.current || !value) return
    const next = { ...(readHeroCache(lastKeyRef.current) || {}), [field]: value }
    if (field === 'image') delete next.video
    if (field === 'video') delete next.image
    cached.current = next
    writeHeroCache(lastKeyRef.current, next)
  }).current

  useEffect(() => {
    const handleInvalidated = () => {
      cached.current = null
    }
    window.addEventListener(CACHE_INVALIDATED_EVENT, handleInvalidated)
    return () => window.removeEventListener(CACHE_INVALIDATED_EVENT, handleInvalidated)
  }, [])

  const handleImageLoaded = useRef((url) => persistField('image', url)).current
  const handleMobileLoaded = useRef((url) => persistField('mobileImage', url)).current

  const displayImage = useCachedHeroUrl(image, image ? null : cached.current?.image, resolvedCacheKey, handleImageLoaded)
  const displayMobileImage = useCachedHeroUrl(mobileImage, mobileImage ? null : cached.current?.mobileImage, resolvedCacheKey, handleMobileLoaded)
  const displayVideo = video || (image || mobileImage ? undefined : cached.current?.video)

  useEffect(() => {
    if (video) persistField('video', video)
  }, [video, persistField])

  useEffect(() => {
    if (!parallax || !sectionRef.current || !mediaRef.current) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        mediaRef.current,
        { yPercent: -15 },
        {
          yPercent: 15,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1,
          },
        }
      )
    }, sectionRef)
    return () => ctx.revert()
  }, [parallax, displayVideo, displayImage, displayMobileImage])

  const sectionClasses = `position-relative overflow-hidden ${className}`.trim()
  const wrapClasses = `position-absolute top-0 start-0 w-100 h-100 overflow-hidden ${bgWrapClassName}`.trim()
  const mediaClasses = parallax
    ? `position-absolute start-0 w-100 object-fit-cover ${bgClassName}`.trim()
    : `position-absolute top-0 start-0 w-100 h-100 object-fit-cover ${bgClassName}`.trim()
  const overlayClasses = `position-absolute top-0 start-0 w-100 h-100 ${overlayClassName}`.trim()
  const mediaStyle = parallax ? PARALLAX_MEDIA_STYLE : undefined

  return (
    <section ref={sectionRef} id={rest.id || 'hero'} className={sectionClasses} {...rest}>
      <div className={wrapClasses}>
        {displayVideo ? (
          <video
            ref={mediaRef}
            src={displayVideo}
            poster={poster || displayImage || undefined}
            autoPlay
            muted
            loop
            playsInline
            fetchPriority="high"
            className={mediaClasses}
            style={mediaStyle}
          />
        ) : displayImage || displayMobileImage ? (
          displayMobileImage ? (
            <picture>
              <source media="(max-width: 767.98px)" srcSet={displayMobileImage} />
              <img
                ref={mediaRef}
                src={displayImage || displayMobileImage}
                alt=""
                fetchPriority="high"
                decoding="async"
                className={mediaClasses}
                style={mediaStyle}
                onLoad={() => image && persistField('image', image)}
              />
            </picture>
          ) : (
            <img
              ref={mediaRef}
              src={displayImage}
              alt=""
              fetchPriority="high"
              decoding="async"
              className={mediaClasses}
              style={mediaStyle}
              onLoad={() => image && persistField('image', image)}
            />
          )
        ) : (
          <div className="placeholder-glow w-100 h-100" aria-hidden="true">
            <span className="placeholder w-100 h-100 bg-secondary opacity-25 d-block" />
          </div>
        )}
        <div className={overlayClasses} />
      </div>
      {children}
    </section>
  )
}
