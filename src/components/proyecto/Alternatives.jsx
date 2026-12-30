import { useState, useEffect } from 'react'
import { fetchProjectsCatalog } from '../../lib/apiFetch.js'
import { mapApiProject, sortProjectsByCustomOrder } from '../../lib/projectUtils.js'
import ScrollAnim from '../ScrollAnim.jsx'
import SplitTitle from '../SplitTitle.jsx'
import ProjectCard from '../ProjectCard.jsx'

const normalizeTipos = (raw) => {
  if (Array.isArray(raw)) return raw.map((t) => String(t).trim().toLowerCase()).filter(Boolean)
  if (typeof raw === 'string') return raw.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean)
  return []
}

export default function Alternatives({ data }) {
  const [cards, setCards] = useState(null)
  const [title, setTitle] = useState(data.title)
  const tipoKey = normalizeTipos(data.tipo).join(',')

  useEffect(() => {
    let cancelled = false
    fetchProjectsCatalog().then(({ data: all, error }) => {
      if (cancelled || error || !Array.isArray(all)) {
        if (!cancelled) setCards([])
        return
      }

      const current = all.find(
        (p) => (data.excludeId && String(p.id) === String(data.excludeId)) || (data.excludeName && p.name === data.excludeName)
      )
      const currentTipos = tipoKey ? tipoKey.split(',') : normalizeTipos(current?.tipo)

      const others = sortProjectsByCustomOrder(
        all.filter((p) => {
          if (data.excludeId && String(p.id) === String(data.excludeId)) return false
          if (data.excludeName && p.name === data.excludeName) return false
          return true
        })
      )

      const sameTipo = currentTipos.length
        ? others.filter((p) => normalizeTipos(p.tipo).some((t) => currentTipos.includes(t)))
        : []

      const picks = (sameTipo.length ? sameTipo : others).slice(0, 3)
      setCards(picks.map(mapApiProject))
      setTitle(data.title || '¿Buscas otras opciones?')
    })
    return () => { cancelled = true }
  }, [data.excludeId, data.excludeName, data.title, tipoKey])

  return (
    <section className="lb-proj-det-alternatives" id="alternativas">
      <div className="container">
        <ScrollAnim as="div" animation="fade-up">
          <SplitTitle as="h2" className="lb-proj-det-section-title" text={title} stagger={0.04} />
        </ScrollAnim>

        <ScrollAnim as="div" className="row row-cols-1 row-cols-md-3 g-4 mt-2" animation="fade-up" stagger={0.1}>
          {(cards || []).map((card) => (
            <div className="col" key={card.name}>
              <ProjectCard project={card} />
            </div>
          ))}
        </ScrollAnim>
      </div>
    </section>
  )
}
