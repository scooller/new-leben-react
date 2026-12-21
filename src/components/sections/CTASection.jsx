import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { images } from '../../data/content.js'
import { apiFetch, resolveApiUrl } from '../../lib/apiFetch.js'
import ScrollAnim from '../ScrollAnim.jsx'

const isExternalUrl = (url) => /^https?:\/\//i.test(String(url || '').trim())

function SlidePicture({ slide }) {
  return (
    <picture>
      {slide.mobileImage && (
        <source media="(max-width: 767px)" srcSet={slide.mobileImage} />
      )}
      <img
        src={slide.desktopImage}
        alt={slide.alt}
        className="img-fluid d-block w-100 mx-auto"
        loading="lazy"
        decoding="async"
      />
    </picture>
  )
}

export default function CTASection() {
  const [section, setSection] = useState(null)
  const [loaded, setLoaded] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    let cancelled = false
    apiFetch('/api/v1/pages/home').then(({ data, error }) => {
      if (cancelled) return
      if (!error && Array.isArray(data?.sections)) {
        const bannerSec = data.sections.find(
          (s) => s.is_active !== false && (s.key === 'banner_cta' || s.section_key === 'banner_cta')
        )
        if (bannerSec) setSection(bannerSec)
      }
      setLoaded(true)
    })
    return () => {
      cancelled = true
    }
  }, [])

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
        }
      })
      .filter(Boolean)

    if (parsed.length > 0) return parsed

    const singleDesktop = section?.data?.image_url
      ? resolveApiUrl(section.data.image_url)
      : images.ctaSection

    return singleDesktop
      ? [
          {
            id: 'default',
            desktopImage: singleDesktop,
            mobileImage: null,
            url: String(section?.data?.cta_href || section?.data?.button_url || '').trim() || null,
            alt: section?.title || '',
          },
        ]
      : []
  }, [loaded, section])

  const total = slides.length
  const safeIndex = total > 0 ? activeIndex % total : 0

  useEffect(() => {
    if (total <= 1 || paused) return undefined
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total)
    }, 5000)
    return () => clearInterval(timer)
  }, [total, paused])

  if (loaded && total === 0) return null

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + total) % total)
  const goNext = () => setActiveIndex((prev) => (prev + 1) % total)

  return (
    <ScrollAnim as="section" className="lb-cta" animation="scale" duration={1}>
      <div className="container text-center p-0">
        {!loaded ? (
          <div className="placeholder-glow w-100" style={{ aspectRatio: '17 / 5' }} aria-hidden="true">
            <span className="placeholder w-100 h-100 bg-secondary opacity-15 d-block" />
          </div>
        ) : (
          <div
            className="carousel slide"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            {total > 1 && (
              <div className="carousel-indicators">
                {slides.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    className={idx === safeIndex ? 'active' : ''}
                    aria-current={idx === safeIndex ? 'true' : undefined}
                    aria-label={`Slide ${idx + 1}`}
                    onClick={() => setActiveIndex(idx)}
                  />
                ))}
              </div>
            )}

            <div className="carousel-inner">
              {slides.map((slide, idx) => {
                const content = <SlidePicture slide={slide} />
                return (
                  <div
                    key={slide.id}
                    className={`carousel-item ${idx === safeIndex ? 'active' : ''}`}
                  >
                    {slide.url ? (
                      isExternalUrl(slide.url) ? (
                        <a href={slide.url} target="_blank" rel="noopener noreferrer" className="d-block">
                          {content}
                        </a>
                      ) : (
                        <Link to={slide.url} className="d-block">
                          {content}
                        </Link>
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
                  onClick={goPrev}
                  aria-label="Anterior"
                >
                  <span className="carousel-control-prev-icon" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="carousel-control-next"
                  onClick={goNext}
                  aria-label="Siguiente"
                >
                  <span className="carousel-control-next-icon" aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </ScrollAnim>
  )
}
