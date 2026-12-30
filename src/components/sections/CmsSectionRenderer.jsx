import { Link } from 'react-router-dom'
import ScrollAnim from '../ScrollAnim.jsx'
import ButtonIcon from '../common/ButtonIcon.jsx'
import CmsRichContent, { hasCtaShortcode } from '../common/CmsRichContent.jsx'
import SectionMedia from '../common/SectionMedia.jsx'
import CTASection from './CTASection.jsx'
import { resolveApiUrl } from '../../lib/apiFetch.js'
import { btnVariantClass, joinCssClasses, sanitizeCssClass } from '../../lib/cssClass.js'

const cleanHtml = (html) => {
  if (!html || typeof html !== 'string') return null
  return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim() ? html : null
}

/**
 * Returns active, non-hero, non-modal sections sorted by sort_order from Filament.
 */
export function getOrderedSections(apiPage) {
  const list = Array.isArray(apiPage?.sections) ? apiPage.sections : []
  return [...list]
    .filter((s) => s && s.is_active !== false && s.key && s.key !== 'hero' && s.type !== 'modal')
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
}

function SectionCtas({ ctaText, ctaHref, ctaIcon, ctaVariant, secondaryCtaText, secondaryCtaHref, secondaryCtaIcon, secondaryCtaVariant, centered = false, dark = false, align = '', inline = false }) {
  if (!ctaText && !secondaryCtaText) return null
  const justify = align === 'left'
    ? 'justify-content-start'
    : align === 'right'
      ? 'justify-content-end'
      : align === 'center' || centered
        ? 'justify-content-center'
        : ''
  const primaryBtnClass = btnVariantClass(ctaVariant, 'btn-danger')
  const secondaryBtnClass = btnVariantClass(secondaryCtaVariant, dark ? 'btn-outline-light' : 'btn-outline-dark')
  return (
    <div className={`d-flex flex-wrap align-items-center gap-3 ${inline ? 'my-3' : 'mt-4'} ${justify}`}>
      {ctaText && (
        <a
          href={ctaHref || '#'}
          className={`btn ${primaryBtnClass} fw-semibold px-4 py-2 rounded-3 shadow-sm d-inline-flex align-items-center justify-content-center gap-2`}
          target={ctaHref?.startsWith('http') ? '_blank' : undefined}
          rel={ctaHref?.startsWith('http') ? 'noopener noreferrer' : undefined}
        >
          <ButtonIcon name={ctaIcon} />
          <span>{ctaText}</span>
        </a>
      )}
      {secondaryCtaText && (
        <a
          href={secondaryCtaHref || '#'}
          className={`btn ${secondaryBtnClass} fw-semibold px-4 py-2 rounded-3 d-inline-flex align-items-center justify-content-center gap-2`}
          target={secondaryCtaHref?.startsWith('http') ? '_blank' : undefined}
          rel={secondaryCtaHref?.startsWith('http') ? 'noopener noreferrer' : undefined}
        >
          <ButtonIcon name={secondaryCtaIcon} />
          <span>{secondaryCtaText}</span>
        </a>
      )}
    </div>
  )
}

function FaqAccordion({ section, items, contentHtml }) {
  const accordionId = `faq-${String(section.key || 'accordion').replace(/[^a-zA-Z0-9_-]/g, '-')}`
  const mid = Math.ceil(items.length / 2)
  const columns = items.length > 1
    ? [
      items.slice(0, mid).map((item, i) => ({ item, idx: i })),
      items.slice(mid).map((item, i) => ({ item, idx: mid + i })),
    ]
    : [items.map((item, i) => ({ item, idx: i }))]

  const renderItem = ({ item, idx }) => {
    const answerHtml = cleanHtml(item.description)
    const rawTitle = String(item.title || item.eyebrow || '').trim()
    const match = rawTitle.match(/^(\d+\.)\s*(.*)$/)
    const numLabel = match ? match[1] : `${idx + 1}.`
    const titleText = match ? match[2] : rawTitle
    const headingId = `${accordionId}-heading-${idx}`
    const collapseId = `${accordionId}-collapse-${idx}`

    return (
      <div key={idx} className="accordion-item border-0 bg-white rounded-4 shadow-sm overflow-hidden">
        <h3 className="accordion-header mb-0" id={headingId}>
          <button
            type="button"
            className="accordion-button collapsed bg-transparent shadow-none fw-medium text-dark lh-sm px-4 py-3"
            data-bs-toggle="collapse"
            data-bs-target={`#${collapseId}`}
            aria-expanded="false"
            aria-controls={collapseId}
          >
            <span>
              <span className="text-danger fw-semibold me-1">{numLabel}</span>
              {titleText}
            </span>
          </button>
        </h3>
        {(answerHtml || item.footnote) && (
          <div
            id={collapseId}
            className="accordion-collapse collapse"
            aria-labelledby={headingId}
            data-bs-parent={`#${accordionId}`}
          >
            <div className="accordion-body px-4 pb-4 pt-1 text-secondary small lh-lg">
              {answerHtml && (
                <div className="lb-wysiwyg-content" dangerouslySetInnerHTML={{ __html: answerHtml }} />
              )}
              {item.footnote && <p className="small text-muted mb-0 mt-2">{item.footnote}</p>}
            </div>
          </div>
        )}
      </div>
    )
  }

  const sectionClass = sanitizeCssClass(section.data?.section_class)
  const titleHtml = cleanHtml(section.title)
  const eyebrowText = String(section.eyebrow || '').trim()
  const subtitleText = String(section.subtitle || '').trim()

  const inlineCta = hasCtaShortcode(contentHtml)
  const renderFaqCtas = (align = '', inline = false) => (
    <SectionCtas
      ctaText={section.data?.cta_text}
      ctaHref={section.data?.cta_href}
      ctaIcon={section.data?.cta_icon}
      ctaVariant={section.data?.cta_variant}
      secondaryCtaText={section.data?.secondary_cta_text}
      secondaryCtaHref={section.data?.secondary_cta_href}
      secondaryCtaIcon={section.data?.secondary_cta_icon}
      secondaryCtaVariant={section.data?.secondary_cta_variant}
      centered
      align={align}
      inline={inline}
    />
  )

  return (
    <section id={section.key} className={joinCssClasses('py-5 bg-light', sectionClass)}>
      <div className="container py-md-3">
        {(eyebrowText || titleHtml || subtitleText || contentHtml) && (
          <ScrollAnim animation="fade-up" className="text-center mb-4 mb-md-5 mx-auto" style={{ maxWidth: '820px' }}>
            {eyebrowText && <p className="text-danger text-uppercase fw-bold small mb-2">{eyebrowText}</p>}
            {titleHtml && (
              <h2 className="h2 fw-bold text-dark mb-2" dangerouslySetInnerHTML={{ __html: titleHtml }} />
            )}
            {subtitleText && <p className="text-secondary mb-0">{subtitleText}</p>}
            {contentHtml && (
              <CmsRichContent
                html={contentHtml}
                className="text-secondary mt-2 lb-wysiwyg-content"
                ctaSlot={(align) => renderFaqCtas(align, true)}
              />
            )}
          </ScrollAnim>
        )}

        {items.length > 0 && (
          <div id={accordionId} className="accordion row g-3 g-lg-4 align-items-start">
            {columns.map((col, colIdx) => (
              <div key={colIdx} className={columns.length > 1 ? 'col-12 col-lg-6 d-flex flex-column gap-3' : 'col-12 d-flex flex-column gap-3'}>
                {col.map(renderItem)}
              </div>
            ))}
          </div>
        )}

        {!inlineCta && renderFaqCtas()}
      </div>
    </section>
  )
}

export default function CmsSectionRenderer({ section }) {
  if (!section || section.is_active === false || section.type === 'modal') return null

  const titleHtml = cleanHtml(section.title)
  const eyebrowText = String(section.eyebrow || '').trim()
  const subtitleText = String(section.subtitle || '').trim()
  const contentHtml = cleanHtml(section.content)
  const sectionClass = sanitizeCssClass(section.data?.section_class)
  const imageClass = sanitizeCssClass(section.data?.image_class)
  const imageUrl = section.data?.image_url ? resolveApiUrl(section.data.image_url) : null
  const mobileImageUrl = section.data?.mobile_image_url ? resolveApiUrl(section.data.mobile_image_url) : null
  const videoUrl = section.data?.video_url ? resolveApiUrl(section.data.video_url) : null
  const videoControls = Boolean(section.data?.video_controls)
  const bannerWidth = section.data?.banner_width === 'container' ? 'container' : 'full'
  const bannerUrl = String(section.data?.banner_url || '').trim() || null
  const mapEmbedUrl = section.data?.map_embed_url || null
  const items = Array.isArray(section.data?.items) ? section.data.items : []
  const showItemsDivider = Boolean(section.data?.items_divider)
  const ctaText = section.data?.cta_text || section.data?.button_label || ''
  const ctaHref = section.data?.cta_href || section.data?.button_url || ''
  const ctaIcon = section.data?.cta_icon || ''
  const ctaVariant = section.data?.cta_variant || ''
  const secondaryCtaText = section.data?.secondary_cta_text || ''
  const secondaryCtaHref = section.data?.secondary_cta_href || ''
  const secondaryCtaIcon = section.data?.secondary_cta_icon || ''
  const secondaryCtaVariant = section.data?.secondary_cta_variant || ''

  const hasContent = Boolean(
    eyebrowText ||
    titleHtml ||
    subtitleText ||
    contentHtml ||
    imageUrl ||
    mobileImageUrl ||
    videoUrl ||
    mapEmbedUrl ||
    items.length > 0 ||
    ctaText ||
    secondaryCtaText
  )
  if (!hasContent) return null

  const inlineCta = hasCtaShortcode(contentHtml)
  const renderSectionCtas = ({ centered = false, dark = false, align = '', inline = false } = {}) => (
    <SectionCtas
      ctaText={ctaText}
      ctaHref={ctaHref}
      ctaIcon={ctaIcon}
      ctaVariant={ctaVariant}
      secondaryCtaText={secondaryCtaText}
      secondaryCtaHref={secondaryCtaHref}
      secondaryCtaIcon={secondaryCtaIcon}
      secondaryCtaVariant={secondaryCtaVariant}
      centered={centered}
      dark={dark}
      align={align}
      inline={inline}
    />
  )

  if (section.type === 'faq_accordion') {
    return <FaqAccordion section={section} items={items} contentHtml={contentHtml} />
  }

  if (section.type === 'banner_cta') {
    const hasItemSlides = items.some((item) => item?.image_url || item?.mobile_image_url)
    if (hasItemSlides) {
      return <CTASection section={section} />
    }

    const hasMedia = Boolean(videoUrl || imageUrl || mobileImageUrl)
    const hasTextOrCta = Boolean(eyebrowText || titleHtml || subtitleText || contentHtml || ctaText || secondaryCtaText)
    const canLinkBanner = Boolean(bannerUrl && !(videoUrl && videoControls))
    const isInternalBannerLink = canLinkBanner && bannerUrl.startsWith('/') && !bannerUrl.startsWith('//')
    const isExternalBannerLink = canLinkBanner && /^https?:\/\//i.test(bannerUrl)
    const bannerAriaLabel = titleHtml
      ? String(titleHtml).replace(/<[^>]*>/g, '').trim() || 'Ver más'
      : 'Ver más'

    const bannerLinkEl = canLinkBanner ? (
      isInternalBannerLink ? (
        <Link to={bannerUrl} className="stretched-link" aria-label={bannerAriaLabel} />
      ) : (
        <a
          href={bannerUrl}
          className="stretched-link"
          aria-label={bannerAriaLabel}
          target={isExternalBannerLink ? '_blank' : undefined}
          rel={isExternalBannerLink ? 'noopener noreferrer' : undefined}
        />
      )
    ) : null

    // Pure media banner (no text or CTA buttons overlaid)
    if (!hasTextOrCta && hasMedia) {
      if (bannerWidth === 'container') {
        return (
          <section id={section.key} className={joinCssClasses('py-4 py-md-5', sectionClass)}>
            <div className="container">
              <div className="position-relative overflow-hidden rounded-4">
                <SectionMedia
                  videoUrl={videoUrl}
                  imageUrl={imageUrl}
                  mobileImageUrl={mobileImageUrl}
                  alt={bannerAriaLabel}
                  controls={videoControls}
                  className={joinCssClasses('w-100 h-auto d-block', imageClass)}
                />
                {bannerLinkEl}
              </div>
            </div>
          </section>
        )
      }

      return (
        <section id={section.key} className={joinCssClasses('position-relative overflow-hidden dvh-100', sectionClass)}>
          <SectionMedia
            videoUrl={videoUrl}
            imageUrl={imageUrl}
            mobileImageUrl={mobileImageUrl}
            alt={bannerAriaLabel}
            controls={videoControls}
            className={joinCssClasses('w-100 h-100 object-fit-cover d-block', imageClass)}
          />
          {bannerLinkEl}
        </section>
      )
    }

    const overlayBody = (
      <>
        {hasMedia && (
          <SectionMedia
            videoUrl={videoUrl}
            imageUrl={imageUrl}
            mobileImageUrl={mobileImageUrl}
            controls={videoControls}
            ariaHidden
            className={joinCssClasses('position-absolute top-0 start-0 w-100 h-100 object-fit-cover opacity-25', videoControls ? '' : 'pe-none', imageClass)}
          />
        )}
        {bannerLinkEl}
        <div className="container position-relative z-1 py-md-4 text-center" style={{ maxWidth: '820px' }}>
          <ScrollAnim animation="fade-up">
            {eyebrowText && <p className="text-danger text-uppercase fw-bold small mb-2">{eyebrowText}</p>}
            {titleHtml && (
              <h2 className="display-6 fw-bold text-white mb-3" dangerouslySetInnerHTML={{ __html: titleHtml }} />
            )}
            {subtitleText && <p className="lead text-white text-opacity-75 mb-3">{subtitleText}</p>}
            {contentHtml && (
              <CmsRichContent
                html={contentHtml}
                className="text-white text-opacity-75 lb-wysiwyg-content"
                ctaSlot={(align) => (ctaText || secondaryCtaText) ? (
                  <div className="position-relative z-2">
                    {renderSectionCtas({ centered: true, dark: true, align, inline: true })}
                  </div>
                ) : null}
              />
            )}
            {!inlineCta && (ctaText || secondaryCtaText) && (
              <div className="position-relative z-2">
                {renderSectionCtas({ centered: true, dark: true })}
              </div>
            )}
          </ScrollAnim>
        </div>
      </>
    )

    if (bannerWidth === 'container') {
      return (
        <section id={section.key} className={joinCssClasses('py-4 py-md-5', sectionClass)}>
          <div className="container">
            <div className="py-5 px-4 bg-dark text-white position-relative overflow-hidden rounded-4">
              {overlayBody}
            </div>
          </div>
        </section>
      )
    }

    return (
      <section id={section.key} className={joinCssClasses('py-5 bg-dark text-white position-relative overflow-hidden d-flex align-items-center min-dvh-100', sectionClass)}>
        {overlayBody}
      </section>
    )
  }

  if (section.type === 'features_list') {
    return (
      <section id={section.key} className={joinCssClasses('py-5 bg-white', sectionClass)}>
        <div className="container">
          {(eyebrowText || titleHtml || subtitleText || contentHtml) && (
            <ScrollAnim animation="fade-up" className="text-center mb-4 mb-md-5 mx-auto" style={{ maxWidth: '760px' }}>
              {eyebrowText && <p className="text-danger text-uppercase fw-bold small mb-2">{eyebrowText}</p>}
              {titleHtml && (
                <h2 className="h2 fw-bold text-dark mb-2" dangerouslySetInnerHTML={{ __html: titleHtml }} />
              )}
              {subtitleText && <p className="text-secondary mb-0">{subtitleText}</p>}
              {contentHtml && (
                <CmsRichContent
                  html={contentHtml}
                  className="text-secondary mt-2 lb-wysiwyg-content"
                  ctaSlot={(align) => renderSectionCtas({ centered: true, align, inline: true })}
                />
              )}
            </ScrollAnim>
          )}
          {items.length > 0 && (
            <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4 text-center align-items-start">
              {items.map((item, idx) => {
                const descHtml = cleanHtml(item.description)
                const itemImg = item.image_url ? resolveApiUrl(item.image_url) : null
                const itemMobileImg = item.mobile_image_url ? resolveApiUrl(item.mobile_image_url) : null
                return (
                  <div key={idx} className={joinCssClasses('col', showItemsDivider ? 'lb-item-divider' : '')}>
                    <ScrollAnim animation="fade-up" delay={0.05 * idx}>
                      {(itemImg || itemMobileImg) && (
                        <SectionMedia
                          imageUrl={itemImg}
                          mobileImageUrl={itemMobileImg}
                          alt={item.title || ''}
                          className={joinCssClasses('img-fluid rounded-3 mb-3 object-fit-cover', sanitizeCssClass(item.image_class))}
                          style={{ maxHeight: '72px' }}
                        />
                      )}
                      {item.eyebrow && <p className="text-danger text-uppercase fw-bold small mb-1">{item.eyebrow}</p>}
                      {item.title && <h3 className="h5 fw-bold text-dark mb-2">{item.title}</h3>}
                      {descHtml && <div className="text-secondary small mb-2" dangerouslySetInnerHTML={{ __html: descHtml }} />}
                      {item.footnote && <p className="small text-muted mb-0">{item.footnote}</p>}
                    </ScrollAnim>
                  </div>
                )
              })}
            </div>
          )}
          {!inlineCta && renderSectionCtas({ centered: true })}
        </div>
      </section>
    )
  }

  if (section.type === 'cards_grid') {
    return (
      <section id={section.key} className={joinCssClasses('py-5 bg-light', sectionClass)}>
        <div className="container">
          {(eyebrowText || titleHtml || subtitleText || contentHtml) && (
            <ScrollAnim animation="fade-up" className="text-center mb-4 mb-md-5 mx-auto" style={{ maxWidth: '760px' }}>
              {eyebrowText && <p className="text-danger text-uppercase fw-bold small mb-2">{eyebrowText}</p>}
              {titleHtml && (
                <h2 className="h2 fw-bold text-dark mb-2" dangerouslySetInnerHTML={{ __html: titleHtml }} />
              )}
              {subtitleText && <p className="text-secondary mb-0">{subtitleText}</p>}
              {contentHtml && (
                <CmsRichContent
                  html={contentHtml}
                  className="text-secondary mt-2 lb-wysiwyg-content"
                  ctaSlot={(align) => renderSectionCtas({ centered: true, align, inline: true })}
                />
              )}
            </ScrollAnim>
          )}
          {items.length > 0 && (
            <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
              {items.map((item, idx) => {
                const descHtml = cleanHtml(item.description)
                const itemImg = item.image_url ? resolveApiUrl(item.image_url) : null
                const itemMobileImg = item.mobile_image_url ? resolveApiUrl(item.mobile_image_url) : null
                return (
                  <div key={idx} className={joinCssClasses('col', showItemsDivider ? 'lb-item-divider' : '')}>
                    <ScrollAnim animation="fade-up" delay={0.05 * idx} className="card border-0 rounded-4 shadow-sm h-100 overflow-hidden">
                      {(itemImg || itemMobileImg) && (
                        <div className="ratio ratio-16x9 bg-light">
                          <SectionMedia
                            imageUrl={itemImg}
                            mobileImageUrl={itemMobileImg}
                            alt={item.title || ''}
                            className={joinCssClasses('w-100 h-100 object-fit-cover', sanitizeCssClass(item.image_class))}
                          />
                        </div>
                      )}
                      <div className="card-body p-4 d-flex flex-column">
                        {item.eyebrow && <p className="text-danger text-uppercase fw-bold small mb-1">{item.eyebrow}</p>}
                        {item.title && <h3 className="h5 fw-bold text-dark mb-2">{item.title}</h3>}
                        {descHtml && <div className="small text-secondary mb-2" dangerouslySetInnerHTML={{ __html: descHtml }} />}
                        {item.footnote && <p className="small text-muted mt-auto mb-0">{item.footnote}</p>}
                        {item.url && (
                          <div className="mt-3">
                            <a
                              href={item.url}
                              className="btn btn-sm btn-outline-danger rounded-3 d-inline-flex align-items-center gap-2"
                              target={item.url.startsWith('http') ? '_blank' : undefined}
                              rel={item.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                            >
                              <ButtonIcon name={item.icon} size={15} />
                              <span>Ver más</span>
                            </a>
                          </div>
                        )}
                      </div>
                    </ScrollAnim>
                  </div>
                )
              })}
            </div>
          )}
          {!inlineCta && renderSectionCtas({ centered: true })}
        </div>
      </section>
    )
  }

  // Default: custom section
  const hasMedia = Boolean(imageUrl || mobileImageUrl || videoUrl || mapEmbedUrl)
  return (
    <section id={section.key} className={joinCssClasses('py-5 bg-white', sectionClass)}>
      <div className="container">
        <div className="row g-4 g-lg-5 align-items-stretch">
          <div className={hasMedia ? 'col-lg-6 align-self-center' : 'col-12'}>
            <ScrollAnim animation="fade-up">
              {eyebrowText && <p className="text-danger text-uppercase fw-bold small mb-2">{eyebrowText}</p>}
              {titleHtml && (
                <h2 className="h2 fw-bold text-dark mb-3" dangerouslySetInnerHTML={{ __html: titleHtml }} />
              )}
              {subtitleText && <p className="lead text-secondary mb-3">{subtitleText}</p>}
              {contentHtml && (
                <CmsRichContent
                  html={contentHtml}
                  className="text-secondary lb-wysiwyg-content"
                  ctaSlot={(align) => renderSectionCtas({ align, inline: true })}
                />
              )}
              {items.length > 0 && (
                <ul className="list-unstyled d-flex flex-column gap-2 mt-3 mb-0">
                  {items.map((item, idx) => {
                    const descHtml = cleanHtml(item.description)
                    return (
                      <li key={idx} className={joinCssClasses('p-3 bg-light rounded-3', showItemsDivider ? 'lb-item-divider' : '')}>
                        {item.eyebrow && <span className="text-danger text-uppercase fw-bold small d-block">{item.eyebrow}</span>}
                        {item.title && <strong className="text-dark d-block">{item.title}</strong>}
                        {descHtml && <div className="small text-secondary mt-1" dangerouslySetInnerHTML={{ __html: descHtml }} />}
                        {item.footnote && <span className="small text-muted d-block mt-1">{item.footnote}</span>}
                      </li>
                    )
                  })}
                </ul>
              )}
              {!inlineCta && renderSectionCtas()}
            </ScrollAnim>
          </div>
          {hasMedia && (
            <div className="col-lg-6">
              <ScrollAnim animation="fade-left" className="h-100">
                {(videoUrl || imageUrl || mobileImageUrl) ? (
                  <div className={joinCssClasses('lb-split-media rounded-4 shadow-sm', videoUrl ? 'bg-dark' : '')}>
                    <SectionMedia
                      videoUrl={videoUrl}
                      imageUrl={imageUrl}
                      mobileImageUrl={mobileImageUrl}
                      alt={section.title || ''}
                      controls={videoControls}
                      className={joinCssClasses('w-100 d-block', imageClass)}
                    />
                  </div>
                ) : mapEmbedUrl ? (
                  <div className="ratio ratio-16x9 rounded-4 overflow-hidden shadow-sm bg-light">
                    <iframe
                      src={mapEmbedUrl}
                      title={section.title || section.key}
                      className="border-0"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      allowFullScreen
                    />
                  </div>
                ) : null}
              </ScrollAnim>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
