import { useEffect, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { apiFetch, fetchProjectsCatalog } from '../../lib/apiFetch.js'
import { joinCssClasses, sanitizeCssClass } from '../../lib/cssClass.js'
import { mapApiProject, sortProjectsByCustomOrder } from '../../lib/projectUtils.js'
import ProjectCard from '../ProjectCard.jsx'
import ProjectCardSkeleton from '../ProjectCardSkeleton.jsx'
import ScrollAnim from '../ScrollAnim.jsx'
import SplitTitle from '../SplitTitle.jsx'
import ButtonIcon from '../common/ButtonIcon.jsx'

export default function ProjectContentSection({ section }) {
  const sectionRef = useRef(null)
  const isLoaded = useSelector((s) => s.ui.isLoaded)
  const [featuredProjects, setFeaturedProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [apiMonthLabel, setApiMonthLabel] = useState('')

  useEffect(() => {
    let cancelled = false

    Promise.all([
      fetchProjectsCatalog(),
      section?.title ? Promise.resolve(null) : apiFetch('/api/v1/site-config'),
    ])
      .then(([projectsRes, configRes]) => {
        if (cancelled) return

        const raw = Array.isArray(projectsRes?.data) ? projectsRes.data : []
        const onlyFeatured = raw.filter((p) => Boolean(p?.is_featured))
        setFeaturedProjects(sortProjectsByCustomOrder(onlyFeatured.map(mapApiProject)))

        const apiLabel = configRes?.data?.featured_project?.month_label
        if (typeof apiLabel === 'string' && apiLabel.trim()) {
          setApiMonthLabel(apiLabel.trim())
        }
        setLoading(false)
        requestAnimationFrame(() => ScrollTrigger.refresh())
      })
      .catch(() => {
        if (!cancelled) setLoading(false)
      })

    return () => { cancelled = true }
  }, [section?.title])

  useEffect(() => {
    if (!isLoaded || featuredProjects.length === 0 || !sectionRef.current) return
    const ctx = gsap.context(() => {
      const st = { trigger: sectionRef.current, start: 'top bottom', end: 'bottom top', scrub: 1 }
      gsap.fromTo('.lb-parallax-text',
        { yPercent: 15 },
        { yPercent: -15, ease: 'none', scrollTrigger: st })
    }, sectionRef)
    return () => ctx.revert()
  }, [isLoaded, featuredProjects.length])

  if (!loading && featuredProjects.length === 0) return null

  const title = section?.title || apiMonthLabel || ''
  const buttonText = section?.data?.cta_text || ''
  const buttonHref = section?.data?.cta_href || '/cotizador#proyectos'
  const buttonIcon = section?.data?.cta_icon || ''
  const sectionClass = sanitizeCssClass(section?.data?.section_class)

  return (
    <>
      <div className="lb-videos-spacer" />
      <div ref={sectionRef}>
        <section className={joinCssClasses('lb-videos container lb-radius-tl lb-radius-tr', sectionClass)} id="proyecto-del-mes">
          <div className="d-flex flex-column gap-3">
            {title && (
              <div className="d-flex justify-content-between align-items-center lb-section-header lb-parallax-text">
                <SplitTitle className="lb-month-label" text={title} />
              </div>
            )}

            <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
              {loading
                ? Array.from({ length: 3 }).map((_, idx) => (
                  <div className="col" key={idx}>
                    <ProjectCardSkeleton />
                  </div>
                ))
                : featuredProjects.map((project) => (
                  <div className="col" key={project.id || project.slug || project.name}>
                    <ProjectCard project={project} />
                  </div>
                ))}
            </div>

            {buttonText && (
              <div className="row justify-content-end align-items-center pt-4 lb-parallax-text">
                <ScrollAnim className="col-md-6 col-12 d-flex justify-content-md-end justify-content-start">
                  <Link to={buttonHref} className="btn btn-dark text-decoration-none flex-fill flex-sm-grow-0 d-inline-flex align-items-center justify-content-center gap-2">
                    <ButtonIcon name={buttonIcon} />
                    <span>{buttonText}</span>
                  </Link>
                </ScrollAnim>
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  )
}
