import { useRef, useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import ScrollAnim from '../ScrollAnim.jsx'
import SplitTitle from '../SplitTitle.jsx'
import { HouseHeartIcon } from '../icons/house-heart.jsx'
import { hover } from '../icons/animated-icon.jsx'
import { apiFetch, resolveApiUrl } from '../../lib/apiFetch.js'
import { joinCssClasses, sanitizeCssClass } from '../../lib/cssClass.js'
import ButtonIcon from '../common/ButtonIcon.jsx'

const resolveMedia = (url) => {
  if (!url || typeof url !== 'string' || !url.trim()) return null
  const trimmed = url.trim()
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed
  return resolveApiUrl(trimmed)
}

export default function ProjectOfMonthSection({ section: propSection }) {
  const iconRef = useRef(null)
  const hasSectionData = Boolean(
    propSection && (
      propSection?.data?.title_highlight ||
      propSection?.data?.photo_url ||
      propSection?.data?.description ||
      propSection?.data?.text ||
      propSection?.title
    )
  )
  const [isEnabled, setIsEnabled] = useState(true)
  const [fetchedData, setFetchedData] = useState(null)

  useEffect(() => {
    if (hasSectionData) return undefined
    let isMounted = true
    Promise.allSettled([
      apiFetch('/api/v1/site-config'),
      propSection ? Promise.resolve({ data: null }) : apiFetch('/api/v1/pages/home'),
    ]).then(([configRes, homeRes]) => {
      if (!isMounted) return
      const configData = configRes.status === 'fulfilled' ? configRes.value?.data : null
      const homeData = homeRes.status === 'fulfilled' ? homeRes.value?.data : null

      const newsConfig = configData?.news_of_month || configData?.project_of_month
      const homeSection = propSection || homeData?.sections?.find((s) => s.key === 'project_of_month' || s.section_key === 'project_of_month')

      if (newsConfig && newsConfig.enabled === false) {
        setIsEnabled(false)
        return
      }

      if (!newsConfig && !homeSection) {
        setFetchedData(null)
        return
      }

      setFetchedData({
        title: newsConfig?.title || homeSection?.title || '',
        titleHighlight: newsConfig?.title_highlight || homeSection?.data?.title_highlight || '',
        text: newsConfig?.description || newsConfig?.text || homeSection?.data?.description || homeSection?.data?.text || '',
        photo_url: newsConfig?.photo_url || homeSection?.data?.photo_url || null,
        video_url: newsConfig?.video_url || homeSection?.data?.video_url || null,
        button_text: newsConfig?.button_text || homeSection?.data?.button_text || '',
        button_link: newsConfig?.button_link || homeSection?.data?.button_link || '',
        button_icon: newsConfig?.button_icon || homeSection?.data?.button_icon || '',
        section_class: newsConfig?.section_class || homeSection?.data?.section_class || '',
        image_class: newsConfig?.image_class || homeSection?.data?.image_class || '',
      })
    }).catch(() => {})

    return () => {
      isMounted = false
    }
  }, [hasSectionData, propSection])

  const apiData = useMemo(() => {
    if (hasSectionData) {
      return {
        title: propSection?.title || '',
        titleHighlight: propSection?.data?.title_highlight || '',
        text: propSection?.data?.description || propSection?.data?.text || '',
        photo_url: propSection?.data?.photo_url || null,
        video_url: propSection?.data?.video_url || null,
        button_text: propSection?.data?.button_text || '',
        button_link: propSection?.data?.button_link || '',
        button_icon: propSection?.data?.button_icon || '',
        section_class: propSection?.data?.section_class || '',
        image_class: propSection?.data?.image_class || '',
      }
    }
    return fetchedData
  }, [hasSectionData, propSection, fetchedData])

  const sectionEnabled = hasSectionData ? propSection?.is_active !== false : isEnabled

  const content = useMemo(() => {
    if (!sectionEnabled || !apiData || (!apiData.title && !apiData.text)) return null

    return {
      title: apiData.title,
      titleHighlight: apiData.titleHighlight,
      text: apiData.text,
      photo: resolveMedia(apiData.photo_url),
      video: resolveMedia(apiData.video_url),
      buttonText: apiData.button_text,
      buttonLink: apiData.button_link,
      buttonIcon: apiData.button_icon,
      sectionClass: sanitizeCssClass(apiData.section_class),
      imageClass: sanitizeCssClass(apiData.image_class),
    }
  }, [sectionEnabled, apiData])

  if (!content) return null

  const titleWithSpace = content.title.endsWith(' ') ? content.title : `${content.title} `
  const isExternal = content.buttonLink?.startsWith('http://') || content.buttonLink?.startsWith('https://')

  return (
    <section id={propSection?.key || 'project_of_month'} className={joinCssClasses('lb-project-month', content.sectionClass)}>
      <div className="container position-relative">
        <div className="row align-items-center gy-4">
          <div className="col-lg-4">
            <ScrollAnim as="div" animation="fade-left" duration={1} className="lb-project-month-photo">
              <img src={content.photo} alt={content.title} className={joinCssClasses('rounded-4 img-fluid', content.imageClass)} loading="lazy" decoding="async" />
            </ScrollAnim>
          </div>

          <div className="col-lg-4">
            <div className="lb-project-month-copy rounded">
              <SplitTitle as='h2' className='lb-project-month-title' dangerouslySetInnerHTML={{ __html: titleWithSpace + '<span className="text-danger">' + content.titleHighlight + '</span>' }} />
              <ScrollAnim as="p" animation="fade-right" duration={1} delay={0.2} className="lb-project-month-text">
                {content.text}
              </ScrollAnim>
              <ScrollAnim as="div" animation="fade-right" duration={1} delay={0.3}>
                {isExternal ? (
                  <a
                    href={content.buttonLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-dark d-inline-flex align-items-center gap-2"
                    {...hover(iconRef)}
                  >
                    {content.buttonIcon ? <ButtonIcon name={content.buttonIcon} size={18} /> : <HouseHeartIcon ref={iconRef} size={18} />}
                    <span>{content.buttonText}</span>
                  </a>
                ) : (
                  <Link
                    to={content.buttonLink}
                    className="btn btn-dark d-inline-flex align-items-center gap-2"
                    {...hover(iconRef)}
                  >
                    {content.buttonIcon ? <ButtonIcon name={content.buttonIcon} size={18} /> : <HouseHeartIcon ref={iconRef} size={18} />}
                    <span>{content.buttonText}</span>
                  </Link>
                )}
              </ScrollAnim>
            </div>
          </div>

          <div className="col-lg-4">
            <ScrollAnim as="div" animation="fade-up" duration={1} className="lb-project-month-visual">
              <div className="lb-iphone-video-shell">
                <video
                  src={content.video}
                  poster={content.photo}
                  muted
                  autoPlay
                  loop
                  playsInline
                  className={joinCssClasses('lb-iphone-video', content.imageClass)}
                />
              </div>
              <img src={`${import.meta.env.BASE_URL}images/home/iphone-container.png`} alt="" className="lb-iphone-frame" loading="lazy" decoding="async" />
            </ScrollAnim>
          </div>
        </div>
      </div>
    </section>
  )
}
