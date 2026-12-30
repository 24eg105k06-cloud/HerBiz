import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  Instagram,
  MapPin,
  MessageCircle,
  Package,
  Send,
  ShoppingBag,
  Store,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import api, { extractErrorMessage, resolveMediaUrl } from '../services/api'

export default function ProductDetailPage() {
  const { id } = useParams()
  const { user, isAuthenticated } = useAuth()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    quantity: 1,
    message: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [enqFeedback, setEnqFeedback] = useState({ type: '', text: '' })

  useEffect(() => {
    setLoading(true)
    api
      .get(`/marketplace/products/${id}/`)
      .then((res) => setProduct(res.data))
      .catch((err) => setError(extractErrorMessage(err, 'Product not found.')))
      .finally(() => setLoading(false))
  }, [id])

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        name: prev.name || user.full_name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
      }))
    }
  }, [user])

  const handleEnquiry = async (e) => {
    e.preventDefault()
    setEnqFeedback({ type: '', text: '' })
    if (!form.name.trim() || !form.email.trim() || form.message.trim().length < 5) {
      setEnqFeedback({ type: 'error', text: 'Please enter your name, email, and a short message.' })
      return
    }
    setSubmitting(true)
    try {
      await api.post('/marketplace/enquiries/', {
        product: product.id,
        ...form,
        quantity: Number(form.quantity) || 1,
      })
      setEnqFeedback({
        type: 'success',
        text: 'Your enquiry has been sent directly to the seller! Track replies in your Dashboard.',
      })
      setForm((prev) => ({ ...prev, quantity: 1, message: '' }))
    } catch (err) {
      setEnqFeedback({ type: 'error', text: extractErrorMessage(err) })
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="hb-spinner mx-auto mb-3" />
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger rounded-4">{error || 'Product not found.'}</div>
        <Link to="/marketplace" className="btn btn-outline-emerald btn-sm">
          <ArrowLeft size={15} className="me-1" /> Back to Marketplace
        </Link>
      </div>
    )
  }

  const isOwner = isAuthenticated && user.id === product.seller_id
  const waDigits = (product.seller_whatsapp || '').replace(/[^\d]/g, '')

  return (
    <div className="container py-4 py-lg-5">
      <Link to="/marketplace" className="d-inline-flex align-items-center gap-1 small fw-semibold mb-3">
        <ArrowLeft size={15} /> Back to Marketplace
      </Link>

      <div className="row g-4">
        <div className="col-lg-6">
          <div className="hb-card overflow-hidden">
            {product.image ? (
              <img
                src={resolveMediaUrl(product.image)}
                alt={product.name}
                className="w-100 object-fit-cover bg-emerald-soft"
                style={{ maxHeight: 460 }}
              />
            ) : (
              <div className="d-flex align-items-center justify-content-center bg-emerald-soft text-emerald" style={{ height: 360 }}>
                <ShoppingBag size={64} opacity={0.35} />
              </div>
            )}
          </div>
        </div>

        <div className="col-lg-6">
          <div className="hb-card p-4 h-100">
            <div className="d-flex flex-wrap gap-2 mb-2">
              <span className="hb-badge-emerald">{product.category_name}</span>
              <span className="hb-badge-gold">
                <Package size={13} /> {product.stock_quantity} in stock
              </span>
              <span className="badge rounded-pill bg-light text-muted d-inline-flex align-items-center gap-1">
                <Eye size={13} /> {product.views_count} views
              </span>
            </div>

            <h2 className="fw-bold mb-2">{product.name}</h2>
            <div className="d-flex align-items-baseline gap-2 mb-3">
              <span className="display-6 fw-bold text-emerald">₹{Number(product.price).toLocaleString('en-IN')}</span>
              <span className="text-muted">per {product.unit}</span>
            </div>

            <p className="text-muted mb-4">{product.description}</p>

            {/* Seller Card */}
            <div className="hb-soft-panel p-3 mb-4">
              <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
                <div className="d-flex align-items-center gap-2">
                  <div className="hb-icon-box solid" style={{ width: 42, height: 42 }}>
                    <Store size={18} />
                  </div>
                  <div>
                    <div className="fw-bold small">{product.seller_business}</div>
                    <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                      by {product.seller_name}
                      {product.seller_location && (
                        <> • <MapPin size={11} className="mb-1" /> {product.seller_location}</>
                      )}
                    </div>
                  </div>
                </div>
                <div className="d-flex gap-2">
                  {waDigits && (
                    <a
                      href={`https://wa.me/${waDigits}?text=${encodeURIComponent(`Hi! I saw "${product.name}" on HERBIZ and would like to enquire.`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-sm btn-emerald d-inline-flex align-items-center gap-1"
                    >
                      <MessageCircle size={14} /> WhatsApp
                    </a>
                  )}
                  {product.seller_instagram && (
                    <a
                      href={`https://instagram.com/${product.seller_instagram.replace(/^@/, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-sm btn-outline-emerald d-inline-flex align-items-center gap-1"
                    >
                      <Instagram size={14} /> Instagram
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Enquiry Form */}
            {isOwner ? (
              <div className="alert alert-info rounded-3 small mb-0">
                This is your product listing. View and reply to customer enquiries from your{' '}
                <Link to="/dashboard" className="fw-semibold">Dashboard</Link>.
              </div>
            ) : (
              <div>
                <h5 className="fw-bold mb-3">Send an Enquiry to Seller</h5>

                {enqFeedback.text && (
                  <div className={`alert ${enqFeedback.type === 'success' ? 'alert-success' : 'alert-danger'} d-flex align-items-center gap-2 small rounded-3 py-2`}>
                    {enqFeedback.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                    <span>{enqFeedback.text}</span>
                  </div>
                )}

                <form onSubmit={handleEnquiry}>
                  <div className="row g-2">
                    <div className="col-sm-6">
                      <label className="form-label small fw-semibold mb-1">Your Name *</label>
                      <input className="form-control form-control-sm" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                    </div>
                    <div className="col-sm-6">
                      <label className="form-label small fw-semibold mb-1">Email *</label>
                      <input type="email" className="form-control form-control-sm" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                    </div>
                    <div className="col-sm-8">
                      <label className="form-label small fw-semibold mb-1">Phone / WhatsApp</label>
                      <input className="form-control form-control-sm" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                    </div>
                    <div className="col-sm-4">
                      <label className="form-label small fw-semibold mb-1">Quantity</label>
                      <input type="number" min="1" className="form-control form-control-sm" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
                    </div>
                    <div className="col-12">
                      <label className="form-label small fw-semibold mb-1">Message *</label>
                      <textarea className="form-control form-control-sm" rows={3} required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Ask about customisation, delivery date, or bulk pricing..." />
                    </div>
                  </div>
                  <button type="submit" disabled={submitting} className="btn btn-emerald w-100 mt-3 d-inline-flex align-items-center justify-content-center gap-2">
                    <Send size={15} />
                    {submitting ? 'Sending Enquiry...' : 'Submit Enquiry'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
