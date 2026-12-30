import { useEffect, useState } from 'react'
import BsModal from './BsModal.jsx'
import ButtonIcon from './ButtonIcon.jsx'
import CmsRichContent, { hasCtaShortcode } from './CmsRichContent.jsx'
import SectionMedia from './SectionMedia.jsx'
import { getActivePageModals, PAGE_MODALS_EVENT } from '../../hooks/usePageAssets.js'
import { resolveApiUrl } from '../../lib/apiFetch.js'
import { btnVariantClass, joinCssClasses, sanitizeCssClass } from '../../lib/cssClass.js'

const cleanHtml = (html) => {
  if (!html || typeof html !== 'string') return null
  return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim() ? html : null
}

const normalizeModalKey = (key) => String(key || '').trim().replace(/^#+/, '')

const MODAL_SIZE_CLASS = {
  sm: 'modal-sm',
  md: '',
  lg: 'modal-lg',
  xl: 'modal-xl',
  fullscreen: 'modal-fullscreen',
  'fullscreen-md-down': 'modal-fullscreen-md-down',
}

const getAnchorModalKey = (anchor) => {
  const rawHref = anchor?.getAttribute('href') || ''
  if (!rawHref.includes('#')) return ''
  if (rawHref.startsWith('#')) return normalizeModalKey(decodeURIComponent(rawHref.slice(1)))
  try {
    const url = new URL(rawHref, window.location.origin)
    if (url.origin === window.location.origin && url.pathname === window.location.pathname && url.hash) {
      return normalizeModalKey(decodeURIComponent(url.hash.slice(1)))
    }
  } catch {
    return ''
  }
  return ''
}

export default function CmsSectionModals() {
  const [modals, setModals] = useState(() => getActivePageModals())
  const [openKey, setOpenKey] = useState(null)

  useEffect(() => {
    const onModalsChange = (e) => {
      const next = Array.isArray(e?.detail) ? e.detail : getActivePageModals()
      setModals(next)
      setOpenKey((curr) => (curr && next.some((m) => normalizeModalKey(m.key) === curr) ? curr : null))
    }
    window.addEventListener(PAGE_MODALS_EVENT, onModalsChange)
    return () => window.removeEventListener(PAGE_MODALS_EVENT, onModalsChange)
  }, [])

  useEffect(() => {
    if (!modals.length) return undefined
    const keys = new Set(modals.map((m) => normalizeModalKey(m.key)).filter(Boolean))

    const openFromHash = () => {
      const hashKey = normalizeModalKey(decodeURIComponent(window.location.hash || ''))
      if (hashKey && keys.has(hashKey)) {
        setOpenKey(hashKey)
      }
    }

    const onClick = (e) => {
      const anchor = e.target.closest?.('a[href*="#"]')
      if (!anchor) return
      const key = getAnchorModalKey(anchor)
      if (!key || !keys.has(key)) return
      e.preventDefault()
      setOpenKey(key)
    }

    openFromHash()
    document.addEventListener('click', onClick)
    window.addEventListener('hashchange', openFromHash)
    return () => {
      document.removeEventListener('click', onClick)
      window.removeEventListener('hashchange', openFromHash)
    }
  }, [modals])

  if (!modals.length) return null

  return (
    <>
      {modals.map((section) => {
        const modalKey = normalizeModalKey(section.key)
        if (!modalKey) return null
        const titleText = cleanHtml(section.title)
        const eyebrowText = String(section.eyebrow || '').trim()
        const subtitleText = String(section.subtitle || '').trim()
        const contentHtml = cleanHtml(section.content)
        const sectionClass = sanitizeCssClass(section.data?.section_class)
        const imageClass = sanitizeCssClass(section.data?.image_class)
        const imageUrl = section.data?.image_url ? resolveApiUrl(section.data.image_url) : null
        const mobileImageUrl = section.data?.mobile_image_url ? resolveApiUrl(section.data.mobile_image_url) : null
        const videoUrl = section.data?.video_url ? resolveApiUrl(section.data.video_url) : null
        const videoControls = Boolean(section.data?.video_controls)
        const items = Array.isArray(section.data?.items) ? section.data.items : []
        const ctaText = section.data?.cta_text || ''
        const ctaHref = section.data?.cta_href || ''
        const ctaIcon = section.data?.cta_icon || ''
        const ctaVariant = btnVariantClass(section.data?.cta_variant, 'btn-danger')
        const secondaryCtaText = section.data?.secondary_cta_text || ''
        const secondaryCtaHref = section.data?.secondary_cta_href || ''
        const secondaryCtaIcon = section.data?.secondary_cta_icon || ''
        const secondaryCtaVariant = btnVariantClass(section.data?.secondary_cta_variant, 'btn-outline-secondary')
        const titleId = `${modalKey}-title`
        const modalSize = section.data?.modal_size || 'lg'
        const sizeClass = MODAL_SIZE_CLASS[modalSize] ?? 'modal-lg'
        const isFullscreen = modalSize === 'fullscreen'

        const inlineCta = hasCtaShortcode(contentHtml)
        const modalCtaButtons = (ctaText || secondaryCtaText) ? (
          <>
            {secondaryCtaText && (
              <a
                href={secondaryCtaHref || '#'}
                className={`btn ${secondaryCtaVariant} rounded-3 m-0 text-nowrap d-inline-flex align-items-center justify-content-center gap-2`}
                target={secondaryCtaHref.startsWith('http') ? '_blank' : undefined}
                rel={secondaryCtaHref.startsWith('http') ? 'noopener noreferrer' : undefined}
                onClick={() => {
                  if (secondaryCtaHref.startsWith('#') && secondaryCtaHref !== `#${modalKey}`) {
                    setOpenKey(null)
                  }
                }}
              >
                <ButtonIcon name={secondaryCtaIcon} />
                <span>{secondaryCtaText}</span>
              </a>
            )}
            {ctaText && (
              <a
                href={ctaHref || '#'}
                className={`btn ${ctaVariant} fw-semibold rounded-3 m-0 text-nowrap d-inline-flex align-items-center justify-content-center gap-2`}
                target={ctaHref.startsWith('http') ? '_blank' : undefined}
                rel={ctaHref.startsWith('http') ? 'noopener noreferrer' : undefined}
                onClick={() => {
                  if (ctaHref.startsWith('#') && ctaHref !== `#${modalKey}`) {
                    setOpenKey(null)
                  }
                }}
              >
                <ButtonIcon name={ctaIcon} />
                <span>{ctaText}</span>
              </a>
            )}
          </>
        ) : null

        return (
          <BsModal
            key={modalKey}
            id={modalKey}
            show={openKey === modalKey}
            onHide={() => setOpenKey((curr) => (curr === modalKey ? null : curr))}
            labelledBy={titleText ? titleId : undefined}
            ariaLabel={!titleText ? modalKey : undefined}
            dialogClassName={joinCssClasses('modal-dialog-centered modal-dialog-scrollable', sizeClass, sectionClass)}
            contentClassName={isFullscreen ? 'border-0 rounded-0 shadow-none' : 'border-0 rounded-4 shadow-lg'}
          >
            <div className="modal-header border-0 pb-0 px-4 pt-4">
              <div>
                {eyebrowText && (
                  <p className="text-danger text-uppercase fw-bold small mb-1">{eyebrowText}</p>
                )}
                {titleText && (
                  <h2 id={titleId} className="modal-title h4 fw-bold text-dark mb-0">
                    {titleText}
                  </h2>
                )}
                {subtitleText && <p className="text-secondary small mb-0 mt-1">{subtitleText}</p>}
              </div>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
                aria-label="Cerrar"
              />
            </div>

            <div className="modal-body px-4 py-4">
              {(videoUrl || imageUrl || mobileImageUrl) && (
                <div className={`mb-3 rounded-3 overflow-hidden ${videoUrl ? 'ratio ratio-16x9 bg-dark' : ''}`.trim()}>
                  <SectionMedia
                    videoUrl={videoUrl}
                    imageUrl={imageUrl}
                    mobileImageUrl={mobileImageUrl}
                    alt={section.title || ''}
                    controls={videoControls}
                    className={joinCssClasses(videoUrl ? 'w-100 h-100 object-fit-cover d-block' : 'img-fluid w-100 d-block', imageClass)}
                  />
                </div>
              )}

              {contentHtml && (
                <CmsRichContent
                  html={contentHtml}
                  className="text-secondary lb-wysiwyg-content mb-3"
                  ctaSlot={(align) => modalCtaButtons ? (
                    <div
                      className={`d-flex flex-wrap align-items-center gap-2 my-3 ${
                        align === 'left'
                          ? 'justify-content-start'
                          : align === 'right'
                            ? 'justify-content-end'
                            : 'justify-content-center'
                      }`}
                    >
                      {modalCtaButtons}
                    </div>
                  ) : null}
                />
              )}

              {items.length > 0 && (
                <div className="row g-3">
                  {items.map((item, idx) => {
                    const itemDesc = cleanHtml(item.description)
                    const itemImg = item.image_url ? resolveApiUrl(item.image_url) : null
                    const itemMobileImg = item.mobile_image_url ? resolveApiUrl(item.mobile_image_url) : null
                    return (
                      <div key={idx} className={items.length === 1 ? 'col-12' : 'col-12 col-md-6'}>
                        <div className="p-3 bg-light rounded-3 h-100">
                          {(itemImg || itemMobileImg) && (
                            <SectionMedia
                              imageUrl={itemImg}
                              mobileImageUrl={itemMobileImg}
                              alt={item.title || ''}
                              className={joinCssClasses('img-fluid rounded-2 mb-2 w-100 object-fit-cover', sanitizeCssClass(item.image_class))}
                            />
                          )}
                          {item.eyebrow && (
                            <p className="text-danger text-uppercase fw-semibold small mb-1">{item.eyebrow}</p>
                          )}
                          {item.title && <h3 className="h6 fw-bold text-dark mb-1">{item.title}</h3>}
                          {itemDesc && (
                            <div
                              className="small text-secondary mb-1"
                              dangerouslySetInnerHTML={{ __html: itemDesc }}
                            />
                          )}
                          {item.footnote && <p className="small text-muted mb-0">{item.footnote}</p>}
                          {item.url && (
                            <a
                              href={item.url}
                              className="btn btn-sm btn-outline-danger mt-2 d-inline-flex align-items-center gap-2"
                              target={item.url.startsWith('http') ? '_blank' : undefined}
                              rel={item.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                            >
                              <ButtonIcon name={item.icon} size={15} />
                              <span>Ver más</span>
                            </a>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {!inlineCta && modalCtaButtons && (
              <div className="modal-footer border-0 pt-0 px-3 px-sm-4 pb-4 flex-nowrap justify-content-center gap-2">
                {modalCtaButtons}
              </div>
            )}
          </BsModal>
        )
      })}
    </>
  )
}
