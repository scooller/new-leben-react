import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import ScrollAnim from '../ScrollAnim.jsx'
import SplitTitle from '../SplitTitle.jsx'
import { apiFetch, fetchProjectsCatalog } from '../../lib/apiFetch.js'
import { ORIENTACION_LABELS, formatMeters, formatPriceUF, formatPrograma, parseValidPrice } from '../../lib/projectUtils.js'

const normalizePrograma = (val) => String(val || '').toLowerCase().replace(/\s+/g, '').trim()

const extractDorms = (val) => {
  const m = String(val || '').match(/(\d+)\s*(?:d\b|dorms?)/i)
  return m ? Number(m[1]) : (/studio/i.test(String(val || '')) ? 0 : null)
}

const getPlantaPrice = (p) => parseValidPrice(p?.precio_final) ?? parseValidPrice(p?.precio_lista)

/**
 * Related projects table — fetches real plantas from API and ranks by active planta.
 */
export default function RelatedProjects({ data, onCotizar }) {
  const [pool, setPool] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  const handleCotizar = (row) => {
    if (onCotizar) {
      onCotizar(row._planta)
      return
    }
    navigate('/cotizador', {
      state: {
        planta: row._planta,
        proyecto_id: row._planta?.proyecto?.id || data.apiId,
      },
    })
  }

  const tipoKey = Array.isArray(data.tipo) ? data.tipo.filter(Boolean).join(',') : ''
  const excludeNonInvest = Boolean(data.excludeNonInvest)
  const activePlanta = data.activePlanta || null

  useEffect(() => {
    let cancelled = false
    setLoading(true)

    ;(async () => {
      let comuna = data.comuna || ''
      let tipos = tipoKey ? tipoKey.split(',') : []

      let catalog = Array.isArray(data.projects) ? data.projects : null
      if (!catalog) {
        const res = await fetchProjectsCatalog()
        if (cancelled) return
        catalog = Array.isArray(res?.data) ? res.data : []
      }

      if (data.apiId && (!tipos.length || !comuna) && catalog) {
        const proj = catalog.find((p) => String(p.id) === String(data.apiId))
        if (!comuna && proj?.comuna) comuna = proj.comuna
        if (!tipos.length && Array.isArray(proj?.tipo)) tipos = proj.tipo.filter(Boolean)
      }

      let baseParams = ''
      if ((tipos.length || excludeNonInvest) && catalog) {
        const normTipos = tipos.map((x) => x.toLowerCase())
        const ids = catalog
          .filter((p) => {
            const pTipos = Array.isArray(p.tipo)
              ? p.tipo.map((t) => String(t).trim().toLowerCase())
              : (typeof p.tipo === 'string' ? p.tipo.toLowerCase().split(',').map((t) => t.trim()) : [])
            return excludeNonInvest
              ? !pTipos.includes('invest')
              : pTipos.some((t) => normTipos.includes(t))
          })
          .map((p) => p.id)
          .filter(Boolean)
        if (ids.length) baseParams = `proyecto_id=${ids.join(',')}&disponible=1`
      }
      if (!baseParams) {
        baseParams = comuna
          ? `comuna=${encodeURIComponent(comuna)}&disponible=1`
          : (data.apiId ? `proyecto_id=${data.apiId}&disponible=1` : 'disponible=1')
      }

      const { data: page, error } = await apiFetch(`/api/v1/plantas?${baseParams}&perPage=100&page=1`)
      if (cancelled) return
      setLoading(false)
      if (error || !Array.isArray(page)) {
        setPool([])
        return
      }
      setPool(page.filter((p) => p.is_available))
    })()
    return () => { cancelled = true }
  }, [data.apiId, data.comuna, data.projects, tipoKey, excludeNonInvest])

  const rows = useMemo(() => {
    if (!pool.length) return []

    const activeId = activePlanta?.id != null ? String(activePlanta.id) : null
    const targetProg = normalizePrograma(activePlanta?.programa)
    const targetDorms = extractDorms(activePlanta?.programa)
    const targetPrice = getPlantaPrice(activePlanta)
    const targetComuna = String(activePlanta?.proyecto?.comuna || data.comuna || '').trim().toLowerCase()

    const candidates = activeId
      ? pool.filter((p) => String(p.id) !== activeId)
      : [...pool]

    const progRank = (p) => {
      if (!targetProg) return 0
      const prog = normalizePrograma(p.programa)
      if (prog === targetProg) return 0
      const d = extractDorms(p.programa)
      if (targetDorms !== null && d !== null && d === targetDorms) return 1
      return 2
    }

    const comunaRank = (p) => {
      if (!targetComuna) return 0
      return String(p?.proyecto?.comuna || '').trim().toLowerCase() === targetComuna ? 0 : 1
    }

    const priceDiff = (p) => {
      if (targetPrice === null) return 0
      const pr = getPlantaPrice(p)
      return pr === null ? Number.MAX_SAFE_INTEGER : Math.abs(pr - targetPrice)
    }

    candidates.sort((a, b) => {
      const pDiff = progRank(a) - progRank(b)
      if (pDiff !== 0) return pDiff
      const cDiff = comunaRank(a) - comunaRank(b)
      if (cDiff !== 0) return cDiff
      return priceDiff(a) - priceDiff(b)
    })

    return candidates.slice(0, 3).map((p) => ({
      proyecto: p.proyecto?.name || data.projectName,
      nombre: `Dpto. ${p.name}`,
      piso: p.piso,
      ubicacion: ORIENTACION_LABELS[p.orientacion] || p.orientacion,
      tipologia: formatPrograma(p.programa),
      superficie: formatMeters(p.superficie_util),
      precio: formatPriceUF(p.precio_final) || formatPriceUF(p.precio_lista),
      _planta: p,
    }))
  }, [pool, activePlanta, data.comuna, data.projectName])

  const headingText = data.projectName
    ? `Alternativas en ${data.projectName}`
    : (data.comuna ? `Alternativas en ${data.comuna}` : (data.title || 'Alternativas relacionadas'))

  return (
    <section className="lb-proj-det-related py-4 py-md-5" id="relacionados">
      <div className="container">
        <div>
          {/* <ScrollAnim as='span' animation='fade-up' className="lb-eyebrow d-block mb-2 text-dark">{data.eyebrow} <strong className='text-danger'>{data.highlight}</strong> </ScrollAnim> */}
          <SplitTitle as='h2' text={headingText} />
        </div>

        <ScrollAnim as="div" className="mt-4 table-responsive" animation="fade-up" delay={0.1}>
          <table className="table table-hover lb-proj-det-table align-middle">
            <thead>
              <tr>
                <th className="lb-proj-det-table-hdr">Proyecto</th>
                <th className="lb-proj-det-table-hdr">Nombre</th>
                <th className="lb-proj-det-table-hdr">Piso</th>
                <th className="d-none d-lg-table-cell lb-proj-det-table-hdr">Ubicación</th>
                <th className="d-none d-lg-table-cell lb-proj-det-table-hdr">Tipología</th>
                <th className="d-none d-lg-table-cell lb-proj-det-table-hdr">Superficie</th>
                <th className="d-none d-lg-table-cell lb-proj-det-table-hdr">Precio</th>
                <th className="lb-proj-det-table-hdr"></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <tr key={i}>
                    <td><span className="placeholder col-12" /></td>
                    <td><span className="placeholder col-12" /></td>
                    <td><span className="placeholder col-12" /></td>
                    <td className="d-none d-lg-table-cell"><span className="placeholder col-12" /></td>
                    <td className="d-none d-lg-table-cell"><span className="placeholder col-12" /></td>
                    <td className="d-none d-lg-table-cell"><span className="placeholder col-12" /></td>
                    <td className="d-none d-lg-table-cell"><span className="placeholder col-12" /></td>
                    <td><span className="placeholder col-6" /></td>
                  </tr>
                ))
              ) : (rows || []).slice(0, 3).map((row, i) => (
                <tr key={i}>
                  <td className="fw-semibold">{row.proyecto}</td>
                  <td className="fw-semibold">{row.nombre}</td>
                  <td>{row.piso}</td>
                  <td className="d-none d-lg-table-cell">{row.ubicacion}</td>
                  <td className="d-none d-lg-table-cell">{row.tipologia}</td>
                  <td className="d-none d-lg-table-cell">{row.superficie}</td>
                  <td className="d-none d-lg-table-cell">{row.precio || ''}</td>
                  <td>
                    {row.precio && (
                      <button
                        className="lb-proj-det-table-link btn btn-link text-decoration-none p-0 border-0"
                        onClick={() => handleCotizar(row)}
                      >
                        Cotizar
                        <img
                          src={`${import.meta.env.BASE_URL}images/icons/arrow-right.svg`}
                          alt=""
                          width="14"
                          height="14"
                          loading="lazy"
                        />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollAnim>
      </div>
    </section>
  )
}
