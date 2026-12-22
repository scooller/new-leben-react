import { useEffect, useMemo, useRef, useState } from 'react'
import Carousel from 'bootstrap/js/dist/carousel'
import { Fancybox } from '@fancyapps/ui'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { X, ChevronLeft, ChevronRight, Image, ZoomIn } from 'lucide-react'
import ScrollAnim from '../ScrollAnim.jsx'
import SplitTitle from '../SplitTitle.jsx'
import { resolveUrl } from '../../lib/resolveUrl.js'

// Fuerza del parallax del carrusel (se sobrescribe desde Inn.jsx)
const PARALLAX_STRENGTH = 14

gsap.registerPlugin(ScrollTrigger)

export default function ProjectFeatureSection({
  eyebrow,
  title,
  description,
  descriptionHtml,
  highlight,
  highlightLogos = [],
  highlightOffer,
  slides = [],
  mediaVideoSrc,
  backgroundImage = null,
  carouselId = 'project-carousel',
  className = 'pb-3 pb-md-5 mb-3 mb-md-5',
  id = 'proyecto',
  ariaLabel = 'Proyecto',
  activeSlide,
  onSlideChange,
  parallaxStrength = PARALLAX_STRENGTH,
  parallaxEase = 'power1.out',
  parallaxScrub = 1.5,
  showIndicators = true,
  // { buttonLabel, items: [{ label, icon, img, alt }] }
  spacesModal,
  carouselSpacing,
}) {
  const [showSpacesModal, setShowSpacesModal] = useState(false)
  const [activeGalleryIndex, setActiveGalleryIndex] = useState(0)
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const spacesModalRef = useRef(null)
  const sectionRef = useRef(null)
  const carouselEl = useRef(null)
  const carouselInstance = useRef(null)
  const currentSlideRef = useRef(0)

  const carouselColumnStyle = useMemo(() => {
    if (!carouselSpacing) return undefined
    const paddingTop = carouselSpacing.top && carouselSpacing.top !== '0' ? carouselSpacing.top : undefined
    const paddingBottom = carouselSpacing.bottom && carouselSpacing.bottom !== '0' ? carouselSpacing.bottom : undefined
    if (!paddingTop && !paddingBottom) return undefined
    return {
      ...(paddingTop ? { paddingTop } : {}),
      ...(paddingBottom ? { paddingBottom } : {}),
    }
  }, [carouselSpacing])

  useEffect(() => {
    const section = sectionRef.current
    const carousel = carouselEl.current
    if (!carousel || !slides.length) return
    const c = new Carousel(carousel, { interval: 5000, ride: 'carousel' })
    carouselInstance.current = c

    const ctx = gsap.context(() => {
      // Parallax sobre el carrusel completo con ease y retraso de inercia (scrub) solo en desktop
      const mm = gsap.matchMedia()
      mm.add('(min-width: 992px)', () => {
        gsap.to(carousel, {
          yPercent: parallaxStrength,
          ease: parallaxEase,
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: parallaxScrub,
            invalidateOnRefresh: true,
          },
        })
      })

      Fancybox.bind(carousel, '[data-fancybox]', {
        Toolbar: { display: { left: [], right: ['close'] } },
      })
    }, section)

    const onSlide = (event) => {
      currentSlideRef.current = event.to
      if (onSlideChange) onSlideChange(event.to)
    }

    carousel.addEventListener('slide.bs.carousel', onSlide)

    return () => {
      carousel.removeEventListener('slide.bs.carousel', onSlide)
      Fancybox.unbind(carousel)
      ctx.revert()
      c.dispose()
      carouselInstance.current = null
    }
  }, [slides.length, onSlideChange, parallaxStrength, parallaxEase, parallaxScrub])

  useEffect(() => {
    if (!carouselInstance.current || !slides.length || typeof activeSlide !== 'number') return
    if (currentSlideRef.current === activeSlide) return
    currentSlideRef.current = activeSlide
    carouselInstance.current.to(Math.max(0, Math.min(activeSlide, slides.length - 1)))
  }, [activeSlide, slides.length])

  // Fancybox para la galería del modal de espacios (bind cuando el modal está abierto)
  useEffect(() => {
    if (!showSpacesModal) return
    const el = spacesModalRef.current
    if (!el) return
    Fancybox.bind(el, '[data-fancybox]', {
      Toolbar: { display: { left: [], right: ['close'] } },
    })
    return () => Fancybox.unbind(el)
  }, [showSpacesModal])

  // Bloquear scroll de body y cerrar con Escape
  useEffect(() => {
    if (!showSpacesModal) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setShowSpacesModal(false)
    }
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [showSpacesModal])

  const resolvedActiveSlide = typeof activeSlide === 'number' ? activeSlide : 0

  return (
    <section ref={sectionRef} className={`lb-inn-proyecto ${className}`.trim()} id={id} aria-label={ariaLabel}>
      <div
        className="container lb-shadow-box px-3 px-md-5 py-3 py-md-4 pt-4 pt-lg-8"
        style={{ '--lb-inn-proyecto-bg': backgroundImage ? `url("${resolveUrl(backgroundImage)}")` : undefined }}
      >
        <div className="row align-items-stretch g-5">
          <div className="col-lg-5 align-self-stretch position-relative lb-inn-proyecto__text-column">
            <div className="h-100 pe-4" animation="fade-up">
              {eyebrow && (
                <ScrollAnim as="span" delay={0.2} animation='flip-x' className="lb-inn-proyecto__eyebrow">
                  {eyebrow}
                </ScrollAnim>
              )}

              {title && (
                <SplitTitle as="h2" className="lb-inn-proyecto__title" text={title} />
              )}

              {description && (
                <ScrollAnim as="p" animation='fade-right' className="lb-inn-proyecto__text">
                  {description}
                </ScrollAnim>
              )}

              {descriptionHtml && (
                <ScrollAnim as="div" animation='fade-right' className="lb-inn-proyecto__text">
                  <div dangerouslySetInnerHTML={{ __html: descriptionHtml }} />
                </ScrollAnim>
              )}

              {(highlight || highlightLogos.length > 0) && (
                <ScrollAnim
                  as="div"
                  className={highlightLogos.length > 0 ? 'row row-cols-2 row-cols-md-4 g-2 align-items-stretch lb-inn-proyecto__highlight mt-3 mt-md-5 mb-2' : 'lb-inn-proyecto__highlight'}
                >
                  {highlight}
                  {highlightLogos.map((logo, index) => (
                    <div className={`col d-flex align-items-center justify-content-center ${index > 0 ? 'border-start border-dark-subtle' : ''}`.trim()} key={logo.src || index}>
                      <img src={resolveUrl(logo.src)} alt={logo.alt || ''} className={`img-fluid ${logo.className || ''}`.trim()} />
                    </div>
                  ))}
                </ScrollAnim>
              )}

              {spacesModal?.galleries?.length > 0 && (
                <ScrollAnim as="div" delay={0.2} animation='scale' className="lb-inn-proyecto__spaces-btn-wrap mt-4">
                  <button
                    type="button"
                    className="btn lb-inn-btn"
                    onClick={() => {
                      setActiveGalleryIndex(0)
                      setActiveImageIndex(0)
                      setShowSpacesModal(true)
                    }}
                  >
                    {(spacesModal.buttonLabel || 'Conoce los espacios').toUpperCase()}
                  </button>
                </ScrollAnim>
              )}

              {(highlightOffer) && (
                <SplitTitle
                  as="h4"
                  className='lb-inn-proyecto__highligthtitle mt-3 mt-md-5'
                  // highlightOffer llega como string con HTML (<b>), se renderiza tal cual
                  dangerouslySetInnerHTML={{ __html: highlightOffer }}
                />
              )}


              {showIndicators && slides.length > 0 && (
                <div className="carousel-indicators position-absolute bottom-0 start-0 lb-inn-proyecto__indicators">
                  {slides.map((slide, index) => (
                    <button
                      type="button"
                      data-bs-target={`#${carouselId}`}
                      data-bs-slide-to={index}
                      className={index === resolvedActiveSlide ? 'active' : ''}
                      aria-label={`Imagen ${index + 1}`}
                      key={slide.img || slide.src || index}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {mediaVideoSrc ? (
            <ScrollAnim className="col-lg-7 d-flex" style={carouselColumnStyle}>
              <div className="lb-inn-proyecto__frame w-100">
                <video
                  src={resolveUrl(mediaVideoSrc)}
                  className="d-block w-100 h-100 object-fit-cover"
                  autoPlay
                  muted
                  loop
                  playsInline
                />
              </div>
            </ScrollAnim>
          ) : slides.length > 0 ? (
            <ScrollAnim className="col-lg-7 d-flex" style={carouselColumnStyle}>
              <div ref={carouselEl} id={carouselId} className="carousel slide carousel-fade w-100 position-relative">
                <div className="carousel-inner lb-inn-proyecto__frame">
                  {slides.map((slide, index) => {
                    const rawTarget = (slide.link && typeof slide.link === 'string' && slide.link.trim()) || slide.img || slide.src
                    const fancyboxHref = resolveUrl(rawTarget)
                    const imgSrc = resolveUrl(slide.img || slide.src)

                    return (
                      <div
                        className={`carousel-item ${index === 0 ? 'active' : ''}`}
                        data-bs-interval="5000"
                        key={index}
                      >
                        <div className="lb-inn-proyecto__parallax">
                          <a
                            href={fancyboxHref}
                            data-fancybox={slide.fancyboxGroup || 'project-gallery'}
                            data-caption={slide.alt || ''}
                            tabIndex={0}
                            className="d-block w-100 h-100 position-relative lb-img-trigger"
                            aria-label="Ampliar imagen"
                            style={{ cursor: 'zoom-in' }}
                          >
                            <img src={imgSrc} className="d-block w-100 h-100 object-fit-cover" alt={slide.alt || `Slide ${index + 1}`} />
                            <span className="lb-img-zoom-badge" aria-label="Ampliar imagen" title="Ampliar imagen">
                              <ZoomIn size={16} />
                            </span>
                          </a>
                        </div>
                      </div>
                    )
                  })}
                </div>
                {slides.length > 1 && (
                  <>
                    <button
                      className="lb-proj-det-gallery-arrow lb-proj-det-gallery-arrow--prev"
                      type="button"
                      data-bs-target={`#${carouselId}`}
                      data-bs-slide="prev"
                      onClick={() => carouselInstance.current?.prev()}
                      aria-label="Anterior"
                    >
                      <ChevronLeft size={20} />
                    </button>
                    <button
                      className="lb-proj-det-gallery-arrow lb-proj-det-gallery-arrow--next"
                      type="button"
                      data-bs-target={`#${carouselId}`}
                      data-bs-slide="next"
                      onClick={() => carouselInstance.current?.next()}
                      aria-label="Siguiente"
                    >
                      <ChevronRight size={20} />
                    </button>
                  </>
                )}
              </div>
            </ScrollAnim>
          ) : null}
        </div>
      </div>
      {/* MODAL ESPACIOS */}
      {spacesModal?.galleries?.length > 0 && (
        <div
          ref={spacesModalRef}
          className={`modal fade lb-inn-spaces-modal ${showSpacesModal ? 'show d-block' : ''}`}
          tabIndex={-1}
          aria-label="Espacios del proyecto"
          style={{ backgroundColor: 'var(--lb-inn-spaces-overlay)', zIndex: 1050, overflowY: 'auto' }}
          onClick={() => setShowSpacesModal(false)}
        >
          <div
            className="modal-dialog modal-fullscreen my-0 p-2 p-md-5"
            onClick={(e) => e.stopPropagation()}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100%' }}
          >
            <button
              type="button"
              className="btn position-fixed top-0 end-0 m-3 m-md-4 p-2 text-white rounded-circle d-flex align-items-center justify-content-center lb-inn-spaces-modal__close"
              aria-label="Cerrar"
              style={{ zIndex: 1060 }}
              onClick={() => setShowSpacesModal(false)}
            >
              <X size={24} />
            </button>
            <div className="modal-content bg-transparent border-0 w-100 my-auto d-flex flex-column justify-content-center align-items-center" style={{ maxWidth: '1200px' }}>

              <div className="modal-body p-0 w-100 d-flex flex-column align-items-center justify-content-center position-relative">
                {/* Main image container */}
                <div className="position-relative w-100 d-flex justify-content-center align-items-center" style={{ aspectRatio: '16/9', maxHeight: '65vh', border: '1px solid var(--lb-inn-spaces-frame-border)', borderRadius: 'var(--bs-border-radius-lg)', overflow: 'hidden' }}>
                  <button
                    type="button"
                    className="btn rounded-circle position-absolute start-0 top-50 translate-middle-y ms-2 ms-md-3 d-flex align-items-center justify-content-center"
                    style={{ width: '40px', height: '40px', backgroundColor: 'var(--lb-inn-spaces-arrow-bg)', border: 'none', color: 'var(--lb-inn-spaces-arrow-color)', zIndex: 2 }}
                    aria-label="Imagen anterior"
                    onClick={() => {
                      if (activeImageIndex > 0) {
                        setActiveImageIndex(activeImageIndex - 1);
                      } else if (activeGalleryIndex > 0) {
                        setActiveGalleryIndex(activeGalleryIndex - 1);
                        setActiveImageIndex(spacesModal.galleries[activeGalleryIndex - 1].images.length - 1);
                      } else {
                        const lastGalleryIndex = spacesModal.galleries.length - 1;
                        setActiveGalleryIndex(lastGalleryIndex);
                        setActiveImageIndex(spacesModal.galleries[lastGalleryIndex].images.length - 1);
                      }
                    }}
                  >
                    <ChevronLeft size={22} />
                  </button>

                  {(() => {
                    const activeImageObj = spacesModal.galleries[activeGalleryIndex]?.images[activeImageIndex];
                    if (!activeImageObj) return null;
                    const activeImgUrl = resolveUrl(activeImageObj.img);
                    return (
                      <a
                        href={activeImgUrl}
                        data-fancybox="inn-espacios"
                        data-caption={activeImageObj.alt || ''}
                        aria-label={`Ampliar imagen`}
                        className="w-100 h-100 position-relative d-block lb-img-trigger"
                        style={{ cursor: 'zoom-in' }}
                      >
                        <img
                          src={activeImgUrl}
                          alt={activeImageObj.alt || ''}
                          className="w-100 h-100 object-fit-contain rounded-3"
                        />
                        <span className="lb-img-zoom-badge" aria-label="Ampliar imagen" title="Ampliar imagen">
                          <ZoomIn size={16} />
                        </span>
                        {activeImageObj.alt && (
                          <span className="lb-inn-spaces-modal__caption mx-auto position-absolute start-0 end-0 bottom-0">{activeImageObj.alt}</span>
                        )}
                      </a>
                    );
                  })()}

                  <button
                    type="button"
                    className="btn rounded-circle position-absolute end-0 top-50 translate-middle-y me-2 me-md-3 d-flex align-items-center justify-content-center"
                    style={{ width: '40px', height: '40px', backgroundColor: 'var(--lb-inn-spaces-arrow-bg)', border: 'none', color: 'var(--lb-inn-spaces-arrow-color)', zIndex: 2 }}
                    aria-label="Siguiente imagen"
                    onClick={() => {
                      const currentGallery = spacesModal.galleries[activeGalleryIndex];
                      if (activeImageIndex < currentGallery.images.length - 1) {
                        setActiveImageIndex(activeImageIndex + 1);
                      } else if (activeGalleryIndex < spacesModal.galleries.length - 1) {
                        setActiveGalleryIndex(activeGalleryIndex + 1);
                        setActiveImageIndex(0);
                      } else {
                        setActiveGalleryIndex(0);
                        setActiveImageIndex(0);
                      }
                    }}
                  >
                    <ChevronRight size={22} />
                  </button>
                </div>

                {/* Tabs / Categories below image */}
                <div className="d-flex justify-content-start justify-content-md-center align-items-center gap-3 gap-md-4 mt-3 mt-md-4 text-uppercase fw-semibold w-100 lb-inn-spaces-modal__tabs-scroll px-2" style={{ fontSize: '0.85rem', letterSpacing: '1px' }}>
                  {spacesModal.galleries.map((gallery, index) => {
                    const isActive = index === activeGalleryIndex;
                    return (
                      <button
                        key={index}
                        type="button"
                        onClick={() => { setActiveGalleryIndex(index); setActiveImageIndex(0); }}
                        className="btn btn-link text-decoration-none p-0 d-inline-flex align-items-center flex-shrink-0"
                        style={{ color: isActive ? 'var(--lb-inn-spaces-accent)' : 'var(--lb-inn-spaces-tab-inactive)', transition: 'color 0.2s', whiteSpace: 'nowrap' }}
                      >
                        <span>{gallery.label}</span>
                        {isActive && (
                          <span className="d-inline-flex align-items-center gap-1 ms-1">
                            <Image size={14} className="flex-shrink-0" />
                            <span>[{activeImageIndex + 1}/{gallery.images.length}]</span>
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Thumbnails of current category */}
                <div className="d-flex justify-content-start justify-content-md-center gap-2 mt-3 mt-md-4 w-100 lb-inn-spaces-modal__thumbs-scroll px-2">
                  {spacesModal.galleries[activeGalleryIndex]?.images.map((imgObj, idx) => {
                    const isActiveThumb = idx === activeImageIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveImageIndex(idx)}
                        className="p-0 bg-transparent flex-shrink-0"
                        style={{
                          width: '72px',
                          height: '52px',
                          overflow: 'hidden',
                          border: isActiveThumb ? '2px solid var(--lb-inn-spaces-accent)' : '2px solid transparent',
                          borderRadius: 'var(--bs-border-radius)',
                          transition: 'border-color 0.2s, opacity 0.2s',
                          opacity: isActiveThumb ? 1 : 0.6
                        }}
                      >
                        <img
                          src={resolveUrl(imgObj.thumb || imgObj.img)}
                          alt={`Thumb ${idx}`}
                          className="w-100 h-100 object-fit-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
