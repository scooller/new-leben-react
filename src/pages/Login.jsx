import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { loginUser } from '../store/slices/authSlice.js'
import { images } from '../data/content.js'
import { Lock, Mail, ArrowRight, Eye, EyeOff } from 'lucide-react'
import { useBsTooltips } from '../hooks/useBsTooltips.js'
import Turnstile from '../components/common/Turnstile.jsx'

export default function Login() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const error = useSelector((s) => s.auth.error)
  const loading = useSelector((s) => s.auth.loading)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [turnstileToken, setTurnstileToken] = useState(null)

  useBsTooltips([showPass])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!turnstileToken) return
    dispatch(loginUser({ email, password, cf_turnstile_response: turnstileToken }))
  }

  // Redirect if login succeeds
  const user = useSelector((s) => s.auth.user)
  useEffect(() => {
    if (user) navigate('/perfil')
  }, [user, navigate])
  if (user) return null

  return (
    <div className="lb-login">
      <div className="lb-login__bg" aria-hidden>
        <img src={images.bgLogin} alt="" />
        <div className="lb-login__overlay" />
      </div>

      <div className="lb-login__card">
        <Link to="/" className="lb-login__logo">
          <img src={images.logoText} alt="Leben" />
        </Link>

        <h1 className="lb-login__title">Portal de Clientes</h1>
        <p className="lb-login__subtitle">Ingresa para ver tu información</p>

        <form onSubmit={handleSubmit} className="lb-utm-form d-flex flex-column gap-3 text-start">
          {error && <div className="alert alert-danger py-2 px-3 small mb-0" role="alert">{error}</div>}

          <div>
            <label htmlFor="lb-login-email" className="visually-hidden">Email</label>
            <div className="input-group">
              <span className="input-group-text bg-white"><Mail size={18} /></span>
              <input
                id="lb-login-email"
                className="form-control"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="lb-login-password" className="visually-hidden">Contraseña</label>
            <div className="input-group">
              <span className="input-group-text bg-white"><Lock size={18} /></span>
              <input
                id="lb-login-password"
                className="form-control"
                type={showPass ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                aria-label={showPass ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                data-bs-toggle="tooltip"
                data-bs-title={showPass ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                className="btn btn-outline-secondary bg-white lb-login__pass-toggle"
                onClick={() => setShowPass((v) => !v)}
              >
                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <Turnstile
            theme="light"
            onVerify={(token) => setTurnstileToken(token)}
            onExpire={() => setTurnstileToken(null)}
          />

          <button type="submit" disabled={loading || !turnstileToken} className="btn btn-success d-flex align-items-center justify-content-center gap-2 fw-semibold py-2">
            {loading ? 'Ingresando...' : 'Ingresar'}
            <ArrowRight size={18} />
          </button>
        </form>

        <Link to="/" className="lb-login__back">← Volver al sitio</Link>
      </div>
    </div>
  )
}
