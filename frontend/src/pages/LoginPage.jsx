import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowRight, Lock, Mail } from 'lucide-react'
import HerbizLogo from '../components/HerbizLogo'
import { useAuth } from '../hooks/useAuth'
import { extractErrorMessage } from '../services/api'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from || '/dashboard'

  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!identifier.trim() || !password) {
      setError('Please enter both your email/username and password.')
      return
    }
    setSubmitting(true)
    try {
      await login(identifier.trim(), password)
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to sign in. Please verify your credentials.'))
    } finally {
      setSubmitting(false)
    }
  }

  const fillDemo = (email, pwd) => {
    setIdentifier(email)
    setPassword(pwd)
    setError('')
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center align-items-center g-4">
        <div className="col-lg-5">
          <div className="hb-card p-4 p-md-5">
            <div className="text-center mb-4">
              <HerbizLogo size={42} />
              <h3 className="fw-bold mt-3 mb-1">Welcome Back</h3>
              <p className="text-muted small mb-0">Sign in to manage your HERBIZ workspace</p>
            </div>

            {error && (
              <div className="alert alert-danger d-flex align-items-center gap-2 py-2 small rounded-3">
                <AlertCircle size={16} className="flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Email or Username</label>
                <div className="input-group">
                  <span className="input-group-text bg-cream border-end-0">
                    <Mail size={16} className="text-emerald" />
                  </span>
                  <input
                    type="text"
                    className="form-control border-start-0"
                    placeholder="you@example.com"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="form-label small fw-semibold">Password</label>
                <div className="input-group">
                  <span className="input-group-text bg-cream border-end-0">
                    <Lock size={16} className="text-emerald" />
                  </span>
                  <input
                    type="password"
                    className="form-control border-start-0"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn btn-emerald w-100 d-inline-flex align-items-center justify-content-center gap-2"
              >
                {submitting ? 'Signing In...' : 'Sign In'}
                {!submitting && <ArrowRight size={16} />}
              </button>
            </form>

            <p className="text-center small text-muted mt-4 mb-0">
              New to HERBIZ?{' '}
              <Link to="/register" className="fw-semibold text-emerald">
                Create a free account
              </Link>
            </p>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="hb-soft-panel p-4 p-md-5">
            <span className="hb-badge-gold mb-2">Hackathon Demo Accounts</span>
            <h5 className="fw-bold mb-2">Quick-Fill Sample Logins</h5>
            <p className="text-muted small mb-4">
              After running <code>python manage.py seed_herbiz</code> on your MySQL database,
              you can click any role below to test role-based dashboards and permissions:
            </p>

            <div className="d-flex flex-column gap-2">
              <button
                type="button"
                className="btn bg-white border text-start rounded-3 p-3"
                onClick={() => fillDemo('ananya@herbiz.demo', 'HerBiz@123')}
              >
                <div className="fw-semibold small text-emerald">Entrepreneur — Aarohi Botanicals</div>
                <div className="text-muted" style={{ fontSize: '0.78rem' }}>ananya@herbiz.demo / HerBiz@123</div>
              </button>
              <button
                type="button"
                className="btn bg-white border text-start rounded-3 p-3"
                onClick={() => fillDemo('meera@herbiz.demo', 'HerBiz@123')}
              >
                <div className="fw-semibold small text-emerald">Entrepreneur — Loom & Leaf Studio</div>
                <div className="text-muted" style={{ fontSize: '0.78rem' }}>meera@herbiz.demo / HerBiz@123</div>
              </button>
              <button
                type="button"
                className="btn bg-white border text-start rounded-3 p-3"
                onClick={() => fillDemo('priya@herbiz.demo', 'HerBiz@123')}
              >
                <div className="fw-semibold small text-emerald">Customer Account — Priya Patel</div>
                <div className="text-muted" style={{ fontSize: '0.78rem' }}>priya@herbiz.demo / HerBiz@123</div>
              </button>
              <button
                type="button"
                className="btn bg-white border text-start rounded-3 p-3"
                onClick={() => fillDemo('admin@herbiz.demo', 'Admin@123')}
              >
                <div className="fw-semibold small text-gold">Administrator Account</div>
                <div className="text-muted" style={{ fontSize: '0.78rem' }}>admin@herbiz.demo / Admin@123</div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
