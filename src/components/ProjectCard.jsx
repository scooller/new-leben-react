import { Link } from 'react-router-dom'
import { images } from '../data/content.js'
import { resolveUrl } from '../lib/resolveUrl.js'
import { apiFetch, registerCacheCleaner, resolveApiUrl } from '../lib/apiFetch.js'

const prefetchedProjectSlugs = new Set()
let detailChunkPreloaded = false

registerCacheCleaner(() => {
  prefetchedProjectSlugs.clear()
})

function prefetchProjectRoute(link) {
  if (!link || !link.startsWith('/proyectos/')) return
  const slug = link.slice('/proyectos/'.length).split(/[/?#]/)[0]?.replace(/^edificio-/, '').trim()
  if (!slug || prefetchedProjectSlugs.has(slug)) return
  prefetchedProjectSlugs.add(slug)

  if (!detailChunkPreloaded) {
    detailChunkPreloaded = true
    import('../pages/ProyectoDetalle.jsx').catch(() => {
      detailChunkPreloaded = false
    })
  }
  apiFetch(`/api/v1/proyectos/${slug}/content`).catch(() => {})
}

/**
 * Reusable project card — Bootstrap card structure.
 * Used in Proyectos listing and anywhere a project preview card is needed.
 * @param {object} project - { image, location, name, entrega, tipologia, equipacion?, price, slug? }
 * @param {string} [to]      - override link target
 * @param {string} [className] - extra classes on the card root
 */
export default function ProjectCard({ project, to, onClick, ctaLabel = 'Ver Proyecto', className = '' }) {
  const capitalize = (str = '') =>
    str.charAt(0).toUpperCase() + str.slice(1).toLowerCase()

  const link = to || `/proyectos/${project.slug || project.name.toLowerCase().replace(/\s+/g, '-').replace(/edificio-/i, '')}`

  // Support both key-based images (from content.js) and full URL paths (from projects.js)
  const rawImage = typeof project.image === 'string' && (project.image.startsWith('http') || project.image.startsWith('/') || project.image.includes('/'))
    ? project.image
    : images[project.image]
  const imgSrc = rawImage && /^\/(?:curator|storage)\//i.test(rawImage)
    ? resolveApiUrl(rawImage)
    : resolveUrl(rawImage)

  const rawExternal = project.usarPaginaWeb && typeof project.paginaWeb === 'string'
    ? project.paginaWeb.trim()
    : ''
  const externalUrl = rawExternal
    ? (/^https?:\/\//i.test(rawExternal) ? rawExternal : `https://${rawExternal}`)
    : null

  const useExternal = !onClick && !to && Boolean(externalUrl)
  const CardTag = onClick ? 'button' : (useExternal ? 'a' : Link)
  const cardProps = onClick
    ? { onClick: () => onClick(project) }
    : (useExternal
      ? { href: externalUrl, target: '_blank', rel: 'noopener' }
      : {
        to: link,
        onMouseEnter: () => prefetchProjectRoute(link),
        onFocus: () => prefetchProjectRoute(link),
      })

  return (
    <CardTag {...cardProps} className={`card lb-proj-card h-100 text-decoration-none ${className}`}>
      {imgSrc && (
        <div className="lb-proj-img-wrap position-relative">
          <img src={imgSrc} alt={project.name} className="card-img-top lb-proj-img d-block" loading="lazy" decoding="async" />
          {project.entrega && (
            <span className="badge bg-danger lb-proj-badge position-absolute top-0 start-0 m-2 text-capitalize">
              {capitalize(project.entrega)}
            </span>
          )}
          {project.comuna && (
            <span className="badge bg-secondary lb-proj-badge position-absolute top-0 end-0 m-2 text-capitalize">
              {capitalize(project.comuna.toLowerCase())}
            </span>
          )}
        </div>
      )}
      <div className="card-body p-3 p-md-4 d-flex flex-column gap-2">
        <h3 className="card-title mb-0 lb-proj-name">{project.name}</h3>
        {project.location && <span className="lb-location">{project.location}</span>}
        <div className="d-flex flex-column gap-1 mt-1">
          {project.tipologia && (
            <span className="lb-proj-info text-muted small">{project.tipologia}</span>
          )}
          {project.precioDesde && (
            <span className="lb-proj-price small fw-semibold">
              Desde {project.precioDesde}
            </span>
          )}
        </div>
      </div>
      <div className="card-footer lb-proj-bottom d-flex align-items-center justify-content-end p-3 p-md-4">
        <div className="lb-explore d-flex align-items-center gap-1">
          <span>{ctaLabel}</span>
          <img src={images.arrowRight} alt="" width="14" height="14" />
        </div>
      </div>
    </CardTag>
  )
}
