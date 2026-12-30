import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowRight, ShoppingBag, Store } from 'lucide-react'
import HerbizLogo from '../components/HerbizLogo'
import { useAuth } from '../hooks/useAuth'
import { extractErrorMessage } from '../services/api'

const BUSINESS_CATEGORIES = [
  ['handmade', 'Handmade & Crafts'],
  ['fashion', 'Fashion & Textiles'],
  ['food', 'Homemade Food & Spices'],
  ['beauty', 'Organic Beauty & Wellness'],
  ['home_decor', 'Home Decor & Candles'],
  ['jewellery', 'Jewellery & Accessories'],
  ['eco', 'Eco-Friendly & Sustainable'],
  ['services', 'Creative & Digital Services'],
  ['other', 'Other'],
]

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    role: 'entrepreneur',
    first_name: '',
    last_name: '',
    username: '',
    email: '',
    phone: '',
    location: '',
    password: '',
    password_confirm: '',
    business_name: '',
    business_category: 'handmade',
    tagline: '',
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.username.trim() || !form.email.trim()) {
      setError('Username and email are required.')
      return
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters long.')
      return
    }
    if (form.password !== form.password_confirm) {
      setError('Passwords do not match.')
      return
    }
    if (form.role === 'entrepreneur' && !form.business_name.trim()) {
      setError('Please enter your business name to create an Entrepreneur profile.')
      return
    }

    setSubmitting(true)
    try {
      await register(form)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(extractErrorMessage(err, 'Registration failed. Please check your details.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div className="hb-card p-4 p-md-5">
            <div className="text-center mb-4">
              <HerbizLogo size={42} />
              <h3 className="fw-bold mt-3 mb-1">Join HERBIZ</h3>
              <p className="text-muted small mb-0">
                Choose your account type to get started with a personalised workspace
              </p>
            </div>

            {/* Role selection */}
            <div className="row g-3 mb-4">
              <div className="col-sm-6">
                <button
                  type="button"
                  onClick={() => update('role', 'entrepreneur')}
                  className="w-100 text-start p-3 rounded-4 border-2 btn"
                  style={{
                    background: form.role === 'entrepreneur' ? '#E8F2EE' : '#fff',
                    borderColor: form.role === 'entrepreneur' ? '#145C46' : 'rgba(20,92,70,0.16)',
                    borderStyle: 'solid',
                  }}
                >
                  <div className="d-flex align-items-center gap-2 mb-1">
                    <Store size={18} className="text-emerald" />
                    <span className="fw-bold text-emerald">Woman Entrepreneur</span>
                  </div>
                  <div className="text-muted small">
                    Sell products, manage enquiries, use growth tools & join HER Community.
                  </div>
                </button>
              </div>
              <div className="col-sm-6">
                <button
                  type="button"
                  onClick={() => update('role', 'customer')}
                  className="w-100 text-start p-3 rounded-4 border-2 btn"
                  style={{
                    background: form.role === 'customer' ? '#FBF4E2' : '#fff',
                    borderColor: form.role === 'customer' ? '#C89D3C' : 'rgba(20,92,70,0.16)',
                    borderStyle: 'solid',
                  }}
                >
                  <div className="d-flex align-items-center gap-2 mb-1">
                    <ShoppingBag size={18} className="text-gold" />
                    <span className="fw-bold" style={{ color: '#8A6512' }}>Customer / Buyer</span>
                  </div>
                  <div className="text-muted small">
                    Discover women-owned brands, send product enquiries & track responses.
                  </div>
                </button>
              </div>
            </div>

            {error && (
              <div className="alert alert-danger d-flex align-items-center gap-2 py-2 small rounded-3">
                <AlertCircle size={16} className="flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="row g-3">
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold">First Name</label>
                  <input className="form-control" value={form.first_name} onChange={(e) => update('first_name', e.target.value)} placeholder="e.g. Riya" />
                </div>
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold">Last Name</label>
                  <input className="form-control" value={form.last_name} onChange={(e) => update('last_name', e.target.value)} placeholder="e.g. Verma" />
                </div>
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold">Username *</label>
                  <input className="form-control" value={form.username} onChange={(e) => update('username', e.target.value)} placeholder="riya_studio" required />
                </div>
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold">Email Address *</label>
                  <input type="email" className="form-control" value={form.email} onChange={(e) => update('email', e.target.value)} placeholder="riya@example.com" required />
                </div>
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold">Phone / WhatsApp</label>
                  <input className="form-control" value={form.phone} onChange={(e) => update('phone', e.target.value)} placeholder="+91 98XXX XXXXX" />
                </div>
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold">City & State</label>
                  <input className="form-control" value={form.location} onChange={(e) => update('location', e.target.value)} placeholder="e.g. Pune, Maharashtra" />
                </div>

                {form.role === 'entrepreneur' && (
                  <div className="col-12 mt-3">
                    <div className="p-3 p-md-4 rounded-4" style={{ background: '#F8F5EC', border: '1px solid rgba(20,92,70,0.12)' }}>
                      <h6 className="fw-bold text-emerald mb-3">Business Profile Details</h6>
                      <div className="row g-3">
                        <div className="col-sm-6">
                          <label className="form-label small fw-semibold">Business Name *</label>
                          <input className="form-control bg-white" value={form.business_name} onChange={(e) => update('business_name', e.target.value)} placeholder="e.g. Bloom Craft Studio" required />
                        </div>
                        <div className="col-sm-6">
                          <label className="form-label small fw-semibold">Business Category</label>
                          <select className="form-select bg-white" value={form.business_category} onChange={(e) => update('business_category', e.target.value)}>
                            {BUSINESS_CATEGORIES.map(([val, label]) => (
                              <option value={val} key={val}>{label}</option>
                            ))}
                          </select>
                        </div>
                        <div className="col-12">
                          <label className="form-label small fw-semibold">Short Tagline</label>
                          <input className="form-control bg-white" value={form.tagline} onChange={(e) => update('tagline', e.target.value)} placeholder="Handcrafted candles & home decor made with love" />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="col-sm-6">
                  <label className="form-label small fw-semibold">Password *</label>
                  <input type="password" className="form-control" value={form.password} onChange={(e) => update('password', e.target.value)} placeholder="Minimum 8 characters" required />
                </div>
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold">Confirm Password *</label>
                  <input type="password" className="form-control" value={form.password_confirm} onChange={(e) => update('password_confirm', e.target.value)} placeholder="Re-enter password" required />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn btn-emerald w-100 mt-4 d-inline-flex align-items-center justify-content-center gap-2"
              >
                {submitting ? 'Creating Account...' : 'Create HERBIZ Account'}
                {!submitting && <ArrowRight size={16} />}
              </button>
            </form>

            <p className="text-center small text-muted mt-4 mb-0">
              Already have an account?{' '}
              <Link to="/login" className="fw-semibold text-emerald">Sign in here</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
