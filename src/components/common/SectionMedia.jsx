/**
 * Reusable media block for CMS sections: renders an autoplay/loop/muted video
 * with the section image as poster (or with native controls if `controls` is true),
 * falling back to a plain <img> when no video is provided.
 */
export default function SectionMedia({
  videoUrl,
  imageUrl,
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

  if (videoUrl && (!prefersReducedMotion || controls || !imageUrl)) {
    return (
      <video
        src={videoUrl}
        poster={imageUrl || undefined}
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

  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={ariaHidden ? '' : alt}
        className={className}
        style={style}
        loading={loading}
        decoding="async"
        aria-hidden={ariaHidden || undefined}
      />
    )
  }

  return null
}
