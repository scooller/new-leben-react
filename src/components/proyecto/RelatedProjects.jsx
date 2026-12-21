import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import ScrollAnim from '../ScrollAnim.jsx'
import SplitTitle from '../SplitTitle.jsx'
import { apiFetch } from '../../lib/apiFetch.js'
import { ORIENTACION_LABELS, formatMeters, formatPriceUF, formatPrograma } from '../../lib/projectUtils.js'

/**
 * Related projects table — fetches real plantas from API.
 */
export default function RelatedProjects({ data, onCotizar }) {
  const [rows, setRows] = useState([])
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

  useEffect(() => {
    if (!data.apiId && !data.comuna) return
    let cancelled = false
    setLoading(true)

    ;(async () => {
      let comuna = data.comuna || ''
      let tipos = tipoKey ? tipoKey.split(',') : []

      if (data.apiId && (!tipos.length || !comuna)) {
        const { data: proj } = await apiFetch(`/api/v1/proyectos/${data.apiId}?fields=id,comuna,tipo`)
        if (cancelled) return
        if (!comuna && proj?.comuna) comuna = proj.comuna
        if (!tipos.length && Array.isArray(proj?.tipo)) tipos = proj.tipo.filter(Boolean)
      }

      let baseParams = ''
      if (comuna && tipos.length) {
        const q = new URLSearchParams({ comuna, tipo: tipos.join(','), fields: 'id', perPage: '100' })
        const { data: matched } = await apiFetch(`/api/v1/proyectos?${q}`)
        if (cancelled) return
        const ids = Array.isArray(matched) ? matched.map((p) => p.id).filter(Boolean) : []
        if (ids.length) baseParams = `proyecto_id=${ids.join(',')}&disponible=1`
      }
      if (!baseParams) {
        baseParams = comuna
          ? `comuna=${encodeURIComponent(comuna)}&disponible=1`
          : `proyecto_id=${data.apiId}&disponible=1`
      }

      const all = []
      let pg = 1
      while (true) {
        const { data: page, error } = await apiFetch(`/api/v1/plantas?${baseParams}&perPage=20&page=${pg}`)
        if (cancelled || error || !Array.isArray(page)) break
        all.push(...page)
        if (page.length < 20 || all.filter((p) => p.is_available).length >= 3) break
        pg++
      }
      if (cancelled) return
      setLoading(false)
      const plantas = all.filter((p) => p.is_available).slice(0, 3)
      if (!plantas.length) {
        setRows([])
        return
      }
      setRows(plantas
        .map((p) => ({
          proyecto: p.proyecto?.name || data.projectName,
          nombre: `Dpto. ${p.name}`,
          piso: p.piso,
          ubicacion: ORIENTACION_LABELS[p.orientacion] || p.orientacion,
          tipologia: formatPrograma(p.programa),
          superficie: formatMeters(p.superficie_util),
          precio: formatPriceUF(p.precio_final) || formatPriceUF(p.precio_lista),
          _planta: p,
        })))
    })()
    return () => { cancelled = true }
  }, [data.apiId, data.comuna, tipoKey, data.projectName])

  return (
    <section className="lb-proj-det-related py-4 py-md-5" id="relacionados">
      <div className="container">
        <div>
          {/* <ScrollAnim as='span' animation='fade-up' className="lb-eyebrow d-block mb-2 text-dark">{data.eyebrow} <strong className='text-danger'>{data.highlight}</strong> </ScrollAnim> */}
          <SplitTitle as='h2' text={`Alternativas en ${data.projectName}`} />
        </div>

        <ScrollAnim as="div" className="mt-4" animation="fade-up" delay={0.1}>
          <table className="table table-hover lb-proj-det-table align-middle">
            <thead className="d-lg-table-row-group">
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
