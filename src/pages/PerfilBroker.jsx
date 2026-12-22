import { useState } from 'react'
import {
  User, Phone, Mail, Award, Home as HomeIcon, Calendar,
  Download, FileText, Trophy, DollarSign, BarChart3, Star, Medal,
} from 'lucide-react'
import { brokersData } from '../data/brokers'
import { formatPriceUF } from '../lib/projectUtils.js'
import EmptySection from '../components/common/EmptySection.jsx'

const TIER_LIST = brokersData.kam.tiers

export default function PerfilBroker({ user, activeTab }) {
  const b = user?.broker || null
  const sales = Array.isArray(user?.sales) ? user.sales : []
  const events = Array.isArray(user?.events) ? user.events : []
  const resources = Array.isArray(user?.resources) ? user.resources : []
  const ranking = Array.isArray(user?.ranking) ? user.ranking : []
  const [resourceProject, setResourceProject] = useState('Todos')

  const displayName = user?.name || user?.email || 'Broker'
  const currentTierIdx = b?.tier ? TIER_LIST.findIndex((t) => t.label === b.tier) : -1
  const currentTier = currentTierIdx >= 0 ? TIER_LIST[currentTierIdx] : null
  const nextTier = currentTierIdx >= 0 ? TIER_LIST[currentTierIdx + 1] : null
  const salesUF = typeof b?.salesUF === 'number' ? b.salesUF : null
  const ufNeeded = nextTier && salesUF !== null ? Math.max(0, nextTier.minUF - salesUF) : null
  const progressPct = nextTier && currentTier && salesUF !== null
    ? Math.min(100, Math.max(0, Math.round(((salesUF - currentTier.minUF) / (nextTier.minUF - currentTier.minUF)) * 100)))
    : (b?.tier && !nextTier ? 100 : 0)

  const projectTabs = ['Todos', ...new Set(resources.map((r) => r.project).filter(Boolean))]
  const filteredResources = resources.filter((r) =>
    resourceProject === 'Todos' ? true : r.project === resourceProject
  )

  return (
    <div className="lb-dashboard">
      {/* TAB 0: Mis Datos */}
      {activeTab === 0 && (
        <div className="lb-dashboard__section">
          <div className="lb-dashboard__card lb-dashboard__card--profile">
            <div className="lb-dashboard__profile-header">
              <div className="lb-dashboard__avatar-lg">
                {user?.avatar ? <img src={user.avatar} alt={displayName} /> : <span>{displayName.charAt(0).toUpperCase()}</span>}
              </div>
              <div>
                <h3>{displayName}</h3>
                <p className="lb-dashboard__muted">Broker asociado · Leben</p>
              </div>
            </div>
            <div className="lb-dashboard__data-grid">
              {user?.rut && <div className="lb-dashboard__data-item"><User size={16} /><div><span className="lb-dashboard__label">RUT</span><span className="lb-dashboard__value">{user.rut}</span></div></div>}
              {user?.phone && <div className="lb-dashboard__data-item"><Phone size={16} /><div><span className="lb-dashboard__label">Teléfono</span><span className="lb-dashboard__value">{user.phone}</span></div></div>}
              {user?.email && <div className="lb-dashboard__data-item"><Mail size={16} /><div><span className="lb-dashboard__label">Email</span><span className="lb-dashboard__value">{user.email}</span></div></div>}
            </div>
          </div>

          {user?.assignedKam && (
            <div className="lb-dashboard__card lb-dashboard__card--kam">
              <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
                <div className="d-flex align-items-center gap-3">
                  <div className="lb-dashboard__avatar-sm bg-danger text-white rounded-circle d-flex align-items-center justify-content-center fw-bold" style={{ width: '42px', height: '42px' }}>
                    {(user.assignedKam.name || 'K').charAt(0)}
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2">
                      <span className="badge text-bg-danger text-uppercase" style={{ fontSize: '0.65rem' }}>KAM a cargo</span>
                      <h5 className="mb-0 fw-bold">{user.assignedKam.name}</h5>
                    </div>
                    {user.assignedKam.role && <p className="lb-dashboard__muted small mb-0">{user.assignedKam.role}</p>}
                  </div>
                </div>
                <div className="d-flex gap-2">
                  {user.assignedKam.whatsappUrl && (
                    <a href={user.assignedKam.whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1 rounded-pill px-3">
                      <Phone size={13} /> WhatsApp
                    </a>
                  )}
                  {user.assignedKam.email && (
                    <a href={`mailto:${user.assignedKam.email}`} className="btn btn-sm btn-outline-dark d-inline-flex align-items-center gap-1 rounded-pill px-3">
                      <Mail size={13} /> Email
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}

          {b && (
            <div className="lb-dashboard__stats-row">
              {b.tier && (
                <div className="lb-dashboard__stat-card">
                  <div className="lb-dashboard__stat-icon"><Medal size={22} /></div>
                  <span className="lb-dashboard__stat-value">{b.tier}</span>
                  <span className="lb-dashboard__stat-label">Categoría actual</span>
                </div>
              )}
              {typeof b.totalSales === 'number' && (
                <div className="lb-dashboard__stat-card">
                  <div className="lb-dashboard__stat-icon"><HomeIcon size={22} /></div>
                  <span className="lb-dashboard__stat-value">{b.totalSales}</span>
                  <span className="lb-dashboard__stat-label">Ventas totales</span>
                </div>
              )}
              {typeof b.rank === 'number' && (
                <div className="lb-dashboard__stat-card">
                  <div className="lb-dashboard__stat-icon"><Trophy size={22} /></div>
                  <span className="lb-dashboard__stat-value">#{b.rank}</span>
                  <span className="lb-dashboard__stat-label">Ranking general</span>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 1: Mi Categoría */}
      {activeTab === 1 && (
        !b?.tier ? (
          <EmptySection />
        ) : (
          <div className="lb-dashboard__section">
            <div className="lb-dashboard__card lb-dashboard__tier-card">
              <div className="lb-dashboard__tier-header">
                <div className="lb-dashboard__tier-badge">
                  <Award size={32} />
                </div>
                <div>
                  <span className="lb-dashboard__label">Categoría actual</span>
                  <h3 className="lb-dashboard__tier-name">{b.tier}</h3>
                </div>
              </div>

              {salesUF !== null && (
                <div className="lb-dashboard__progress">
                  <div className="lb-dashboard__progress-info">
                    <span>Ventas acumuladas: <strong>UF {salesUF.toLocaleString('es-CL')}</strong></span>
                    <span>{progressPct}%</span>
                  </div>
                  <div
                    className="progress lb-dashboard__progress-bar"
                    role="progressbar"
                    aria-valuenow={progressPct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="Progreso hacia siguiente categoría"
                  >
                    <div className="progress-bar lb-dashboard__progress-fill" style={{ width: `${progressPct}%` }} />
                  </div>
                  {nextTier && ufNeeded !== null ? (
                    <p className="lb-dashboard__progress-hint">
                      Te faltan <strong>UF {ufNeeded.toLocaleString('es-CL')}</strong> para subir a {nextTier.label}
                    </p>
                  ) : (
                    <p className="lb-dashboard__progress-hint">¡Estás en la categoría máxima!</p>
                  )}
                </div>
              )}
            </div>

            <div className="lb-dashboard__tier-ladder">
              {TIER_LIST.map(({ label, minUF, maxUF }, idx) => (
                <div key={label} className={`lb-dashboard__tier-step ${label === b.tier ? 'current' : ''} ${idx < currentTierIdx ? 'passed' : ''}`}>
                  <span className="lb-dashboard__tier-step-icon"><Medal size={18} /></span>
                  <span>{label}</span>
                  <small className="lb-dashboard__tier-step-range">
                    {minUF.toLocaleString('es-CL')}{maxUF ? `–${maxUF.toLocaleString('es-CL')}` : '+'} UF
                  </small>
                </div>
              ))}
            </div>
          </div>
        )
      )}

      {/* TAB 2: Mis Ventas */}
      {activeTab === 2 && (
        sales.length === 0 ? (
          <EmptySection message="Sin historial de ventas disponible" />
        ) : (
          <div className="lb-dashboard__section">
            <div className="lb-dashboard__card">
              <h4 className="lb-dashboard__card-title"><HomeIcon size={20} /> Historial de ventas</h4>
              <div className="lb-dashboard__table-wrap table-responsive">
                <table className="lb-dashboard__table">
                  <thead>
                    <tr>
                      <th>Cliente</th>
                      <th>Proyecto</th>
                      <th>Unidad</th>
                      <th>Precio (UF)</th>
                      <th>Fecha</th>
                      <th>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sales.map((s) => {
                      const formattedPrice = formatPriceUF(s.priceUF)
                      return (
                        <tr key={s.id}>
                          <td>{s.client}</td>
                          <td>{s.project}</td>
                          <td>{s.unit}</td>
                          <td className="fw-semibold text-dark">{formattedPrice || ''}</td>
                          <td className="lb-dashboard__muted">{s.date}</td>
                          <td>
                            <span className={`lb-dashboard__badge lb-dashboard__badge--${s.status === 'pagada' ? 'green' : 'yellow'}`}>
                              {s.status}
                            </span>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )
      )}

      {/* TAB 3: Comisiones */}
      {activeTab === 3 && (
        sales.length === 0 ? (
          <EmptySection message="Sin información de comisiones disponible" />
        ) : (
          <div className="lb-dashboard__section">
            <div className="lb-dashboard__card">
              <h4 className="lb-dashboard__card-title"><DollarSign size={20} /> Detalle de comisiones</h4>
              <div className="lb-dashboard__table-wrap table-responsive">
                <table className="lb-dashboard__table">
                  <thead>
                    <tr>
                      <th>Cliente</th>
                      <th>Proyecto</th>
                      <th>% Comisión</th>
                      <th>Comisión</th>
                      <th>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sales.map((s) => (
                      <tr key={s.id}>
                        <td>{s.client}</td>
                        <td>{s.project}</td>
                        <td>{s.commissionPct && <span className="badge text-bg-light border text-dark fw-semibold">{s.commissionPct}</span>}</td>
                        <td className="lb-dashboard__value">{s.commission || ''}</td>
                        <td>
                          <span className={`lb-dashboard__badge lb-dashboard__badge--${s.status === 'pagada' ? 'green' : 'yellow'}`}>
                            {s.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )
      )}

      {/* TAB 4: Eventos */}
      {activeTab === 4 && (
        events.length === 0 ? (
          <EmptySection message="Sin eventos disponibles" />
        ) : (
          <div className="lb-dashboard__section">
            <div className="lb-dashboard__events-list">
              {events.map((ev) => (
                <div key={ev.id} className="lb-dashboard__card lb-dashboard__event-item">
                  <div className="lb-dashboard__event-date">
                    <span className="lb-dashboard__event-day">{ev.date?.split(' ')[0]}</span>
                    <span className="lb-dashboard__event-month">{ev.date?.split(' ')[1]}</span>
                  </div>
                  <div className="lb-dashboard__event-info">
                    <h4 className="lb-dashboard__event-title">{ev.title}</h4>
                    <div className="lb-dashboard__event-meta">
                      <span className="lb-dashboard__muted"><Calendar size={14} /> {ev.date}{ev.time ? ` · ${ev.time}` : ''}</span>
                      {ev.location && <span className="lb-dashboard__muted">{ev.location}</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      )}

      {/* TAB 5: Recursos */}
      {activeTab === 5 && (
        resources.length === 0 ? (
          <EmptySection message="Sin recursos disponibles" />
        ) : (
          <div className="lb-dashboard__section">
            <div className="lb-dashboard__card">
              <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
                <h4 className="lb-dashboard__card-title mb-0"><FileText size={20} /> Recursos de marketing</h4>
                <span className="text-muted small">{filteredResources.length} archivo{filteredResources.length !== 1 ? 's' : ''} disponible{filteredResources.length !== 1 ? 's' : ''}</span>
              </div>

              {projectTabs.length > 1 && (
                <div className="d-flex flex-wrap gap-2 mb-4">
                  {projectTabs.map((proj) => (
                    <button
                      key={proj}
                      type="button"
                      className={`btn btn-sm rounded-pill px-3 fw-medium ${resourceProject === proj ? 'btn-danger shadow-sm' : 'btn-outline-secondary'}`}
                      onClick={() => setResourceProject(proj)}
                    >
                      {proj}
                    </button>
                  ))}
                </div>
              )}

              <div className="lb-dashboard__docs-grid">
                {filteredResources.map((r, i) => (
                  <a key={`${r.name}-${i}`} href={r.file} className="lb-dashboard__doc-card text-decoration-none" download>
                    <div className="lb-dashboard__doc-icon"><FileText size={24} /></div>
                    <div className="w-100 mb-1 d-flex align-items-center justify-content-between">
                      {r.project && <span className="badge text-bg-light border text-secondary" style={{ fontSize: '0.65rem' }}>{r.project}</span>}
                      {r.type && <span className="lb-dashboard__doc-type">{r.type}</span>}
                    </div>
                    <span className="lb-dashboard__doc-name">{r.name}</span>
                    <Download size={18} className="lb-dashboard__doc-download" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        )
      )}

      {/* TAB 6: Ranking */}
      {activeTab === 6 && (
        ranking.length === 0 ? (
          <EmptySection message="Sin ranking disponible" />
        ) : (
          <div className="lb-dashboard__section">
            <div className="lb-dashboard__card">
              <h4 className="lb-dashboard__card-title"><BarChart3 size={20} /> Ranking de brokers</h4>
              {typeof b?.rank === 'number' && (
                <div className="lb-dashboard__ranking-summary">
                  <div className="lb-dashboard__rank-position">
                    <Trophy size={28} />
                    <div>
                      <span className="lb-dashboard__rank-num">#{b.rank}</span>
                      {b.totalBrokers && <span className="lb-dashboard__muted">de {b.totalBrokers} brokers</span>}
                    </div>
                  </div>
                </div>
              )}

              <div className="lb-dashboard__table-wrap table-responsive">
                <table className="lb-dashboard__table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Broker</th>
                      <th>Ventas</th>
                      <th>Tier</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ranking.map((row) => (
                      <tr key={row.pos} className={row.you ? 'lb-dashboard__table-row--you' : ''}>
                        <td className="lb-dashboard__rank-cell">
                          {row.pos <= 3 && <Star size={14} className="lb-dashboard__rank-star" />}
                          {row.pos}
                        </td>
                        <td>{row.name}</td>
                        <td>{row.sales}</td>
                        <td><span className="lb-dashboard__badge lb-dashboard__badge--outline">{row.tier}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )
      )}
    </div>
  )
}
