// ============================================================
// HeroShell — estructura común de todos los heroes:
// <section> + fondo (imagen o video) + overlay + contenido.
// Cada página pasa sus propias clases CSS (lb-hero, lb-proj-hero,
// lb-inn-hero, lb-brokers-hero) para reutilizar su SCSS.
// ============================================================

export default function HeroShell({
  className = '',
  video,                       // src de video (si hay, usa video; si no, image)
  poster,
  image,
  bgWrapClassName = '',
  bgClassName = 'object-fit-cover',
  overlayClassName = '',
  children,
  ...rest
}) {
  return (
    <section className={className} {...rest}>
      <div className={bgWrapClassName}>
        {video ? (
          <video
            src={video}
            poster={poster}
            autoPlay
            muted
            loop
            playsInline
            fetchPriority="high"
            className={bgClassName}
          />
        ) : image ? (
          <img
            src={image}
            alt=""
            fetchPriority="high"
            decoding="async"
            className={bgClassName}
          />
        ) : (
          <div className="placeholder-glow w-100 h-100" aria-hidden="true">
            <span className="placeholder w-100 h-100 bg-secondary opacity-25 d-block" />
          </div>
        )}
        <div className={overlayClassName} />
      </div>
      {children}
    </section>
  )
}
