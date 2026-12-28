import ScrollAnim from '../ScrollAnim.jsx'
import SplitTitle from '../SplitTitle.jsx'
import HeroShell from './HeroShell.jsx'

export default function Hero({ title, subtitle, badge, bottom, video, image, mobileImage, poster, loading = false }) {
  const resolvedVideo = loading ? undefined : video
  const resolvedTitle = loading ? '' : (title || '')

  return (
    <HeroShell
      id="inicio"
      className="lb-hero container-fluid d-flex flex-column align-items-center justify-content-end"
      video={resolvedVideo}
      image={loading ? undefined : image}
      mobileImage={loading ? undefined : mobileImage}
      poster={loading ? undefined : poster}
      bgWrapClassName="lb-hero-bg-wrap"
      overlayClassName="lb-hero-overlay"
    >
      <ScrollAnim as="div" className="position-relative d-flex flex-column align-items-center w-100 text-center" animation="fade-up" stagger={0.15} start="top 90%">
        {badge && (
          <span className="badge bg-danger text-uppercase px-3 py-2 mb-3 rounded-pill" style={{ letterSpacing: '1px' }}>
            {badge}
          </span>
        )}
        {resolvedTitle ? (
          <SplitTitle as="h1" className="lb-hero-title mb-4" text={resolvedTitle} stagger={0.08} />
        ) : null}
        {subtitle && (
          <p className="lead text-light opacity-75 mb-4">{subtitle}</p>
        )}
        {bottom}
      </ScrollAnim>
    </HeroShell>
  )
}
