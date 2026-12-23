import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'

// ============================================================
// HeroShell — estructura común de todos los heroes:
// <section> + fondo (imagen o video) + overlay + contenido.
// Usa utilidades nativas de Bootstrap para posicionamiento,
// tamaño y object-fit; cada página solo aporta estilos propios.
// ============================================================

// const PARALLAX_MEDIA_STYLE = { top: '-20%', bottom: '-20%', height: '140%', willChange: 'transform' }
const PARALLAX_MEDIA_STYLE = { top: '-2.5%', willChange: 'transform' }

export default function HeroShell({
  className = '',
  video,                       // src de video (si hay, usa video; si no, image)
  poster,
  image,
  mobileImage,
  bgWrapClassName = '',
  bgClassName = '',
  overlayClassName = '',
  parallax = false,
  children,
  ...rest
}) {
  const sectionRef = useRef(null)
  const mediaRef = useRef(null)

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
  }, [parallax, video, image, mobileImage])

  const sectionClasses = `position-relative overflow-hidden ${className}`.trim()
  const wrapClasses = `position-absolute top-0 start-0 w-100 h-100 overflow-hidden ${bgWrapClassName}`.trim()
  const mediaClasses = parallax
    ? `position-absolute start-0 w-100 h-100 object-fit-cover ${bgClassName}`.trim()
    : `position-absolute top-0 start-0 w-100 h-100 object-fit-cover ${bgClassName}`.trim()
  const overlayClasses = `position-absolute top-0 start-0 w-100 h-100 ${overlayClassName}`.trim()
  const mediaStyle = parallax ? PARALLAX_MEDIA_STYLE : undefined

  return (
    <section ref={sectionRef} className={sectionClasses} {...rest}>
      <div className={wrapClasses}>
        {video ? (
          <video
            ref={mediaRef}
            src={video}
            poster={poster}
            autoPlay
            muted
            loop
            playsInline
            fetchPriority="high"
            className={mediaClasses}
            style={mediaStyle}
          />
        ) : image || mobileImage ? (
          mobileImage ? (
            <picture>
              <source media="(max-width: 767.98px)" srcSet={mobileImage} />
              <img
                ref={mediaRef}
                src={image || mobileImage}
                alt=""
                fetchPriority="high"
                decoding="async"
                className={mediaClasses}
                style={mediaStyle}
              />
            </picture>
          ) : (
            <img
              ref={mediaRef}
              src={image}
              alt=""
              fetchPriority="high"
              decoding="async"
              className={mediaClasses}
              style={mediaStyle}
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
