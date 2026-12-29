/**
 * Reusable media block for CMS sections: renders an autoplay/loop/muted video
 * with the section image as poster (or with native controls if `controls` is true),
 * falling back to <picture> (when mobileImageUrl differs) or plain <img>.
 */
export default function SectionMedia({
  videoUrl,
  imageUrl,
  mobileImageUrl,
  alt = '',
  controls = false,
  className = 'w-100 h-100 object-fit-cover d-block',
  style,
  loading = 'lazy',
  ariaHidden = false,
}) {
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches

  const primaryImage = imageUrl || mobileImageUrl || null

  if (videoUrl && (!prefersReducedMotion || controls || !primaryImage)) {
    return (
      <video
        src={videoUrl}
        poster={primaryImage || undefined}
        controls={Boolean(controls)}
        autoPlay={!controls && !prefersReducedMotion}
        loop={!controls}
        muted={!controls}
        playsInline
        preload="metadata"
        className={className}
        style={style}
        aria-hidden={ariaHidden || undefined}
      />
    )
  }

  if (primaryImage) {
    const imgEl = (
      <img
        src={primaryImage}
        alt={ariaHidden ? '' : alt}
        className={className}
        style={style}
        loading={loading}
        decoding="async"
        aria-hidden={ariaHidden || undefined}
      />
    )

    if (mobileImageUrl && mobileImageUrl !== primaryImage) {
      return (
        <picture>
          <source media="(max-width: 767.98px)" srcSet={mobileImageUrl} />
          {imgEl}
        </picture>
      )
    }

    return imgEl
  }

  return null
}
