import {
  User, Phone, Mail, FileText, Download, Building2, MapPin, Calendar,
  TrendingUp, CheckCircle2, Circle, Clock,
} from 'lucide-react'
import { formatPriceUF } from '../lib/projectUtils.js'
import EmptySection from '../components/common/EmptySection.jsx'

export default function PerfilComprador({ user, activeTab }) {
  const p = user?.property || null
  const prog = user?.progress || null
  const documents = Array.isArray(user?.documents) ? user.documents : []
  const news = Array.isArray(user?.news) ? user.news : []
  const displayName = user?.name || user?.email || 'Cliente'
  const propertyPrice = p ? formatPriceUF(p.price_uf ?? p.priceUF) : null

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
                <p className="lb-dashboard__muted">Cliente Leben</p>
              </div>
            </div>
            <div className="lb-dashboard__data-grid">
              {user?.rut && (
                <div className="lb-dashboard__data-item">
                  <User size={16} />
                  <div>
                    <span className="lb-dashboard__label">RUT</span>
                    <span className="lb-dashboard__value">{user.rut}</span>
                  </div>
                </div>
              )}
              {user?.phone && (
                <div className="lb-dashboard__data-item">
                  <Phone size={16} />
                  <div>
                    <span className="lb-dashboard__label">Teléfono</span>
                    <span className="lb-dashboard__value">{user.phone}</span>
                  </div>
                </div>
              )}
              {user?.email && (
                <div className="lb-dashboard__data-item">
                  <Mail size={16} />
                  <div>
                    <span className="lb-dashboard__label">Email</span>
                    <span className="lb-dashboard__value">{user.email}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {user?.assignedBroker && (
            <div className="lb-dashboard__card">
              <h4 className="lb-dashboard__card-title">Asesor asignado</h4>
              <div className="lb-dashboard__broker-info">
                <div className="lb-dashboard__avatar-sm">{(user.assignedBroker.name || 'A').charAt(0)}</div>
                <div>
                  <p className="lb-dashboard__value">{user.assignedBroker.name}</p>
                  <p className="lb-dashboard__muted text-break">
                    {[user.assignedBroker.phone, user.assignedBroker.email].filter(Boolean).join(' · ')}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 1: Mi Propiedad */}
      {activeTab === 1 && (
        !p ? (
          <EmptySection message="Sin información de propiedad disponible" />
        ) : (
          <div className="lb-dashboard__section">
            <div className="lb-dashboard__card">
              <div className="lb-dashboard__card-header">
                <h4 className="lb-dashboard__card-title"><Building2 size={20} /> {p.projectName}</h4>
                {p.status && <span className="lb-dashboard__badge lb-dashboard__badge--green">{p.status}</span>}
              </div>
              <div className="lb-dashboard__data-grid">
                {p.address && <div className="lb-dashboard__data-item"><MapPin size={16} /><div><span className="lb-dashboard__label">Dirección</span><span className="lb-dashboard__value">{p.address}</span></div></div>}
                {p.unit && <div className="lb-dashboard__data-item"><Building2 size={16} /><div><span className="lb-dashboard__label">Unidad</span><span className="lb-dashboard__value">{[p.unit, p.floor].filter(Boolean).join(' · ')}</span></div></div>}
                {p.typology && <div className="lb-dashboard__data-item"><Building2 size={16} /><div><span className="lb-dashboard__label">Tipología</span><span className="lb-dashboard__value">{p.typology}</span></div></div>}
                {p.surface && <div className="lb-dashboard__data-item"><Building2 size={16} /><div><span className="lb-dashboard__label">Superficie</span><span className="lb-dashboard__value">{p.surface}</span></div></div>}
                {p.orientation && <div className="lb-dashboard__data-item"><Building2 size={16} /><div><span className="lb-dashboard__label">Orientación</span><span className="lb-dashboard__value">{p.orientation}</span></div></div>}
                {propertyPrice && <div className="lb-dashboard__data-item"><Building2 size={16} /><div><span className="lb-dashboard__label">Precio</span><span className="lb-dashboard__value">{propertyPrice}</span></div></div>}
              </div>
              {p.paymentMethod && (
                <div className="lb-dashboard__payment-info">
                  <span className="lb-dashboard__label">Forma de pago</span>
                  <p>{p.paymentMethod}</p>
                </div>
              )}
            </div>
          </div>
        )
      )}

      {/* TAB 2: Estado de Avance */}
      {activeTab === 2 && (
        !prog ? (
          <EmptySection message="Sin información de avance disponible" />
        ) : (
          <div className="lb-dashboard__section">
            <div className="lb-dashboard__card">
              <h4 className="lb-dashboard__card-title"><TrendingUp size={20} /> Progreso de obra</h4>
              <div className="lb-dashboard__progress">
                <div
                  className="progress lb-dashboard__progress-bar"
                  role="progressbar"
                  aria-valuenow={prog.percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Progreso de obra"
                >
                  <div className="progress-bar lb-dashboard__progress-fill" style={{ width: `${prog.percent}%` }} />
                </div>
                <span className="lb-dashboard__progress-value">{prog.percent}%</span>
              </div>

              <div className="lb-dashboard__timeline">
                {(prog.milestones || []).map((m) => (
                  <div key={m.label} className={`lb-dashboard__milestone lb-dashboard__milestone--${m.status}`}>
                    <div className="lb-dashboard__milestone-icon">
                      {m.status === 'done' && <CheckCircle2 size={20} />}
                      {m.status === 'current' && <Clock size={20} />}
                      {m.status === 'pending' && <Circle size={20} />}
                    </div>
                    <div className="lb-dashboard__milestone-info">
                      <span className="lb-dashboard__milestone-label">{m.label}</span>
                      <span className="lb-dashboard__milestone-date">{m.date}</span>
                    </div>
                    {m.status === 'current' && <span className="lb-dashboard__badge lb-dashboard__badge--red">En curso</span>}
                    {m.status === 'done' && <span className="lb-dashboard__badge lb-dashboard__badge--green">Completado</span>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )
      )}

      {/* TAB 3: Documentos */}
      {activeTab === 3 && (
        documents.length === 0 ? (
          <EmptySection message="Sin documentos disponibles" />
        ) : (
          <div className="lb-dashboard__section">
            <div className="lb-dashboard__card">
              <h4 className="lb-dashboard__card-title"><FileText size={20} /> Documentos para descargar</h4>
              <div className="lb-dashboard__docs-grid">
                {documents.map((doc) => (
                  <a key={doc.name} href={doc.file} className="lb-dashboard__doc-card" download>
                    <div className="lb-dashboard__doc-icon"><FileText size={24} /></div>
                    <span className="lb-dashboard__doc-name">{doc.name}</span>
                    <Download size={18} className="lb-dashboard__doc-download" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        )
      )}

      {/* TAB 4: Noticias */}
      {activeTab === 4 && (
        news.length === 0 ? (
          <EmptySection message="Sin noticias disponibles" />
        ) : (
          <div className="lb-dashboard__section">
            <div className="lb-dashboard__news-list">
              {news.map((n) => (
                <article key={n.id} className="lb-dashboard__card lb-dashboard__news-item">
                  <div className="lb-dashboard__news-meta">
                    <span className="lb-dashboard__news-tag">{n.tag}</span>
                    <span className="lb-dashboard__muted"><Calendar size={14} /> {n.date}</span>
                  </div>
                  <h4 className="lb-dashboard__news-title">{n.title}</h4>
                  <p className="lb-dashboard__news-excerpt">{n.excerpt}</p>
                </article>
              ))}
            </div>
          </div>
        )
      )}

      {/* TAB 5: Mensajería */}
      {activeTab === 5 && (
        <EmptySection message="Mensajería sin información disponible" />
      )}
    </div>
  )
}
