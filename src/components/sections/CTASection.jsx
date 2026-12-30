import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Carousel from 'bootstrap/js/dist/carousel'
import { apiFetch, resolveApiUrl } from '../../lib/apiFetch.js'
import { joinCssClasses, sanitizeCssClass } from '../../lib/cssClass.js'
import ScrollAnim from '../ScrollAnim.jsx'
import SectionMedia from '../common/SectionMedia.jsx'

const CAROUSEL_ID = 'bannerCtaCarousel'
const isExternalUrl = (url) => /^https?:\/\//i.test(String(url || '').trim())

function SlidePicture({ slide, fullWidth = false }) {
  const imgClass = sanitizeCssClass(slide.imageClass)
  if (slide.videoUrl) {
    return (
      <SectionMedia
        videoUrl={slide.videoUrl}
        imageUrl={slide.desktopImage}
        mobileImageUrl={slide.mobileImage}
        alt={slide.alt}
        controls={slide.videoControls}
        className={joinCssClasses('w-100 d-block object-fit-cover', fullWidth ? 'dvh-100' : '', imgClass)}
      />
    )
  }
  return (
    <picture>
      {slide.mobileImage && (
        <source media="(max-width: 767.98px)" srcSet={slide.mobileImage} />
      )}
      <img
        src={slide.desktopImage}
        alt={slide.alt}
        className={joinCssClasses(fullWidth ? 'w-100 dvh-100 object-fit-cover d-block' : 'img-fluid d-block w-100 mx-auto', imgClass)}
        loading="lazy"
        decoding="async"
      />
    </picture>
  )
}

export default function CTASection({ section: propSection, loading: propLoading }) {
  const isControlled = propSection !== undefined || propLoading !== undefined
  const [fetchedSection, setFetchedSection] = useState(null)
  const [fetchedLoaded, setFetchedLoaded] = useState(false)
  const carouselRef = useRef(null)

  useEffect(() => {
    if (isControlled) return undefined
    let cancelled = false
    apiFetch('/api/v1/pages/home').then(({ data, error }) => {
      if (cancelled) return
      if (!error && Array.isArray(data?.sections)) {
        const bannerSec = data.sections.find(
          (s) => s.is_active !== false && (s.key === 'banner_cta' || s.section_key === 'banner_cta')
        )
        if (bannerSec) setFetchedSection(bannerSec)
      }
      setFetchedLoaded(true)
    })
    return () => {
      cancelled = true
    }
  }, [isControlled])

  const section = isControlled ? propSection : fetchedSection
  const loaded = isControlled ? !propLoading : fetchedLoaded

  const slides = useMemo(() => {
    if (!loaded) return []

    const rawItems = Array.isArray(section?.data?.items) ? section.data.items : []
    const parsed = rawItems
      .map((item, idx) => {
        const desktop = item?.image_url ? resolveApiUrl(item.image_url) : ''
        const mobile = item?.mobile_image_url ? resolveApiUrl(item.mobile_image_url) : ''
        const primary = desktop || mobile
        if (!primary) return null
        return {
          id: item?.id || idx,
          desktopImage: primary,
          mobileImage: mobile && mobile !== primary ? mobile : null,
          url: String(item?.url || '').trim() || null,
          alt: item?.title || section?.title || '',
          imageClass: item?.image_class || section?.data?.image_class || '',
        }
      })
      .filter(Boolean)

    if (parsed.length > 0) return parsed

    const singleDesktop = section?.data?.image_url
      ? resolveApiUrl(section.data.image_url)
      : null
    const singleMobile = section?.data?.mobile_image_url
      ? resolveApiUrl(section.data.mobile_image_url)
      : null
    const singlePrimary = singleDesktop || singleMobile
    const singleVideo = section?.data?.video_url
      ? resolveApiUrl(section.data.video_url)
      : null

    return singlePrimary || singleVideo
      ? [
        {
          id: 'default',
          desktopImage: singlePrimary,
          mobileImage: singleMobile && singleMobile !== singlePrimary ? singleMobile : null,
          videoUrl: singleVideo,
          videoControls: Boolean(section?.data?.video_controls),
          url: String(section?.data?.banner_url || section?.data?.cta_href || section?.data?.button_url || '').trim() || null,
          alt: section?.title || '',
          imageClass: section?.data?.image_class || '',
        },
      ]
      : []
  }, [loaded, section])

  const total = slides.length

  useEffect(() => {
    const el = carouselRef.current
    if (!el || total <= 1) return undefined
    const carousel = new Carousel(el, { interval: 5000, ride: 'carousel', pause: 'hover' })
    return () => carousel.dispose()
  }, [total])

  if (loaded && total === 0) return null

  const carouselId = section?.key
    ? `${CAROUSEL_ID}-${String(section.key).replace(/[^a-zA-Z0-9_-]/g, '-')}`
    : CAROUSEL_ID
  const isFullWidth = section?.data?.banner_width === 'full'

  return (
    <ScrollAnim
      as="section"
      id={section?.key || 'banner_cta'}
      className={joinCssClasses(isFullWidth ? 'position-relative overflow-hidden' : 'lb-cta', sanitizeCssClass(section?.data?.section_class))}
      animation="scale"
      duration={1}
    >
      <div className={isFullWidth ? 'w-100 text-center p-0' : 'container text-center p-0 lb-shadow-down'}>
        {!loaded ? (
          <div className="placeholder-glow w-100" style={{ aspectRatio: '17 / 5' }} aria-hidden="true">
            <span className="placeholder w-100 h-100 bg-secondary opacity-25 d-block" />
          </div>
        ) : (
          <div
            ref={carouselRef}
            id={carouselId}
            className="carousel slide carousel-fade"
          >
            {total > 1 && (
              <div className="carousel-indicators">
                {slides.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    data-bs-target={`#${carouselId}`}
                    data-bs-slide-to={idx}
                    className={idx === 0 ? 'active' : undefined}
                    aria-current={idx === 0 ? 'true' : undefined}
                    aria-label={`Slide ${idx + 1}`}
                  />
                ))}
              </div>
            )}

            <div className="carousel-inner">
              {slides.map((slide, idx) => {
                const content = <SlidePicture slide={slide} fullWidth={isFullWidth} />
                const canLink = Boolean(slide.url && !(slide.videoUrl && slide.videoControls))
                const isInternalRoute = canLink && slide.url.startsWith('/') && !slide.url.startsWith('//')
                return (
                  <div
                    key={slide.id}
                    className={`carousel-item${idx === 0 ? ' active' : ''}`}
                  >
                    {canLink ? (
                      isExternalUrl(slide.url) ? (
                        <a href={slide.url} target="_blank" rel="noopener noreferrer" className="d-block">
                          {content}
                        </a>
                      ) : isInternalRoute ? (
                        <Link to={slide.url} className="d-block">
                          {content}
                        </Link>
                      ) : (
                        <a href={slide.url} className="d-block">
                          {content}
                        </a>
                      )
                    ) : (
                      content
                    )}
                  </div>
                )
              })}
            </div>

            {total > 1 && (
              <>
                <button
                  type="button"
                  className="carousel-control-prev"
                  data-bs-target={`#${carouselId}`}
                  data-bs-slide="prev"
                >
                  <span className="carousel-control-prev-icon" aria-hidden="true" />
                  <span className="visually-hidden">Anterior</span>
                </button>
                <button
                  type="button"
                  className="carousel-control-next"
                  data-bs-target={`#${carouselId}`}
                  data-bs-slide="next"
                >
                  <span className="carousel-control-next-icon" aria-hidden="true" />
                  <span className="visually-hidden">Siguiente</span>
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </ScrollAnim>
  )
}
