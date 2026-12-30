import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BadgeCheck,
  Check,
  Clock,
  Instagram,
  MapPin,
  Search,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import api, { extractErrorMessage, resolveMediaUrl } from '../services/api'

const BUSINESS_CATEGORIES = [
  ['', 'All Categories'],
  ['handmade', 'Handmade & Crafts'],
  ['fashion', 'Fashion & Textiles'],
  ['food', 'Homemade Food & Spices'],
  ['beauty', 'Organic Beauty & Wellness'],
  ['home_decor', 'Home Decor & Candles'],
  ['jewellery', 'Jewellery & Accessories'],
  ['eco', 'Eco-Friendly & Sustainable'],
  ['services', 'Creative & Digital Services'],
]

export default function CommunityPage() {
  const { isAuthenticated, user } = useAuth()
  const [tab, setTab] = useState('discover')
  const [entrepreneurs, setEntrepreneurs] = useState([])
  const [connections, setConnections] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Connect modal
  const [connectTarget, setConnectTarget] = useState(null)
  const [connectMessage, setConnectMessage] = useState('')
  const [sending, setSending] = useState(false)

  const loadDiscover = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = {}
      if (search.trim()) params.search = search.trim()
      if (category) params.category = category
      const res = await api.get('/community/entrepreneurs/', { params })
      setEntrepreneurs(res.data)
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load entrepreneurs.'))
    } finally {
      setLoading(false)
    }
  }, [search, category])

  const loadConnections = useCallback(async () => {
    if (!isAuthenticated) {
      setConnections([])
      return
    }
    try {
      const res = await api.get('/community/connections/')
      setConnections(res.data)
    } catch {
      // Ignore silent fail
    }
  }, [isAuthenticated])

  useEffect(() => {
    const t = setTimeout(loadDiscover, 220)
    return () => clearTimeout(t)
  }, [loadDiscover])

  useEffect(() => {
    loadConnections()
  }, [loadConnections])

  const handleSendRequest = async (e) => {
    e.preventDefault()
    if (!connectTarget) return
    setSending(true)
    try {
      await api.post('/community/connections/', {
        receiver: connectTarget.user_id,
        message: connectMessage.trim(),
      })
      setConnectTarget(null)
      setConnectMessage('')
      await Promise.all([loadDiscover(), loadConnections()])
    } catch (err) {
      alert(extractErrorMessage(err))
    } finally {
      setSending(false)
    }
  }

  const respond = async (connId, action) => {
    try {
      await api.post(`/community/connections/${connId}/respond/`, { action })
      await Promise.all([loadDiscover(), loadConnections()])
    } catch (err) {
      alert(extractErrorMessage(err))
    }
  }

  const removeConn = async (connId) => {
    if (!window.confirm('Remove this connection request?')) return
    try {
      await api.delete(`/community/connections/${connId}/`)
      await Promise.all([loadDiscover(), loadConnections()])
    } catch (err) {
      alert(extractErrorMessage(err))
    }
  }

  const receivedPending = connections.filter((c) => c.receiver === user?.id && c.status === 'pending')
  const sentPending = connections.filter((c) => c.sender === user?.id && c.status === 'pending')
  const accepted = connections.filter((c) => c.status === 'accepted')

  return (
    <div className="container py-4 py-lg-5">
      <div className="hb-page-header mb-4">
        <span className="hb-badge-gold mb-2">
          <Users size={13} /> Peer Network
        </span>
        <h2 className="fw-bold mb-1">HER Community</h2>
        <p className="mb-0 small" style={{ color: 'rgba(248,245,236,0.86)' }}>
          Discover fellow women entrepreneurs, build meaningful collaborations, and grow together.
        </p>
      </div>

      {/* Tabs */}
      <div className="d-flex flex-wrap gap-2 mb-4">
        <button type="button" className={`hb-pill ${tab === 'discover' ? 'active' : ''}`} onClick={() => setTab('discover')}>
          Discover Entrepreneurs ({entrepreneurs.length})
        </button>
        {isAuthenticated && (
          <>
            <button type="button" className={`hb-pill ${tab === 'received' ? 'active' : ''}`} onClick={() => setTab('received')}>
              Incoming Requests {receivedPending.length > 0 && <span className="badge bg-warning text-dark ms-1">{receivedPending.length}</span>}
            </button>
            <button type="button" className={`hb-pill ${tab === 'accepted' ? 'active' : ''}`} onClick={() => setTab('accepted')}>
              My Connections ({accepted.length})
            </button>
            <button type="button" className={`hb-pill ${tab === 'sent' ? 'active' : ''}`} onClick={() => setTab('sent')}>
              Sent ({sentPending.length})
            </button>
          </>
        )}
      </div>

      {tab === 'discover' && (
        <>
          <div className="hb-card p-3 mb-4">
            <div className="row g-3 align-items-center">
              <div className="col-md-7">
                <div className="input-group">
                  <span className="input-group-text bg-cream border-end-0">
                    <Search size={16} className="text-emerald" />
                  </span>
                  <input
                    className="form-control border-start-0"
                    placeholder="Search businesses, founders, or cities..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>
              <div className="col-md-5">
                <select className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
                  {BUSINESS_CATEGORIES.map(([v, l]) => <option value={v} key={v}>{l}</option>)}
                </select>
              </div>
            </div>
          </div>

          {error && <div className="alert alert-danger rounded-3">{error}</div>}

          {loading ? (
            <div className="text-center py-5"><div className="hb-spinner mx-auto" /></div>
          ) : entrepreneurs.length === 0 ? (
            <div className="hb-card p-5 text-center text-muted small">No entrepreneurs matched your search.</div>
          ) : (
            <div className="row g-4">
              {entrepreneurs.map((ep) => (
                <div className="col-md-6 col-lg-4" key={ep.id}>
                  <div className="hb-card hb-card-hover p-4 h-100 d-flex flex-column">
                    <div className="d-flex align-items-center gap-3 mb-3">
                      {ep.profile_image ? (
                        <img
                          src={resolveMediaUrl(ep.profile_image)}
                          alt={ep.business_name}
                          className="rounded-circle object-fit-cover border"
                          style={{ width: 54, height: 54 }}
                        />
                      ) : (
                        <div
                          className="rounded-circle bg-emerald-soft text-emerald fw-bold d-flex align-items-center justify-content-center flex-shrink-0"
                          style={{ width: 54, height: 54, fontSize: '1.2rem' }}
                        >
                          {ep.business_name[0]?.toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="d-flex align-items-center gap-1">
                          <h6 className="fw-bold mb-0 text-truncate">{ep.business_name}</h6>
                          {ep.is_verified && <BadgeCheck size={16} className="text-emerald flex-shrink-0" title="Verified" />}
                        </div>
                        <div className="text-muted small text-truncate">{ep.owner_name}</div>
                      </div>
                    </div>

                    <div className="d-flex flex-wrap gap-2 mb-2">
                      <span className="hb-badge-emerald">{ep.category_display}</span>
                      <span className="hb-badge-gold">{ep.products_count} product(s)</span>
                    </div>

                    {ep.tagline && <p className="small fw-medium mb-1">{ep.tagline}</p>}
                    <p className="text-muted small flex-grow-1 mb-3">{ep.bio}</p>

                    <div className="d-flex justify-content-between align-items-center small text-muted mb-3">
                      <span><MapPin size={13} className="me-1" />{ep.location || 'India'}</span>
                      {ep.instagram_handle && (
                        <a href={`https://instagram.com/${ep.instagram_handle.replace(/^@/, '')}`} target="_blank" rel="noreferrer" className="d-inline-flex align-items-center gap-1">
                          <Instagram size={13} /> {ep.instagram_handle}
                        </a>
                      )}
                    </div>

                    <div className="mt-auto">
                      {!isAuthenticated ? (
                        <Link to="/login" className="btn btn-outline-emerald btn-sm w-100">
                          Sign in to Connect
                        </Link>
                      ) : ep.connection_status === 'self' ? (
                        <span className="btn btn-light btn-sm w-100 disabled">Your Business Profile</span>
                      ) : ep.connection_status === 'accepted' ? (
                        <span className="btn btn-sm w-100 bg-emerald-soft text-emerald fw-semibold d-inline-flex align-items-center justify-content-center gap-1">
                          <UserCheck size={15} /> Connected
                        </span>
                      ) : ep.connection_status === 'pending' && ep.connection_direction === 'sent' ? (
                        <span className="btn btn-sm w-100 bg-gold-soft text-gold fw-semibold d-inline-flex align-items-center justify-content-center gap-1">
                          <Clock size={14} /> Request Sent
                        </span>
                      ) : ep.connection_status === 'pending' && ep.connection_direction === 'received' ? (
                        <div className="d-flex gap-2">
                          <button type="button" className="btn btn-emerald btn-sm flex-grow-1" onClick={() => respond(ep.connection_id, 'accept')}>
                            <Check size={14} className="me-1" /> Accept
                          </button>
                          <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => respond(ep.connection_id, 'reject')}>
                            <X size={14} />
                          </button>
                        </div>
                      ) : ep.connection_status === 'rejected' ? (
                        <span className="btn btn-light btn-sm w-100 disabled">Declined</span>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-emerald btn-sm w-100 d-inline-flex align-items-center justify-content-center gap-1"
                          onClick={() => {
                            setConnectTarget(ep)
                            setConnectMessage(`Hi ${ep.owner_name}, I'd love to connect and explore collaboration ideas!`)
                          }}
                        >
                          <UserPlus size={15} /> Connect
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {tab === 'received' && (
        <div className="row g-3">
          {receivedPending.length === 0 ? (
            <div className="col-12"><div className="hb-card p-5 text-center text-muted small">No pending incoming connection requests.</div></div>
          ) : receivedPending.map((c) => (
            <div className="col-md-6" key={c.id}>
              <div className="hb-card p-4">
                <h6 className="fw-bold mb-0">{c.sender_business}</h6>
                <div className="text-muted small mb-2">{c.sender_name} • {c.sender_location}</div>
                {c.message && <p className="small bg-cream p-3 rounded-3 mb-3">{c.message}</p>}
                <div className="d-flex gap-2">
                  <button type="button" className="btn btn-emerald btn-sm flex-grow-1" onClick={() => respond(c.id, 'accept')}>
                    <Check size={14} className="me-1" /> Accept Request
                  </button>
                  <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => respond(c.id, 'reject')}>
                    <X size={14} className="me-1" /> Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'accepted' && (
        <div className="row g-3">
          {accepted.length === 0 ? (
            <div className="col-12"><div className="hb-card p-5 text-center text-muted small">No accepted connections yet. Start connecting in the Discover tab!</div></div>
          ) : accepted.map((c) => {
            const isSender = c.sender === user?.id
            return (
              <div className="col-md-6" key={c.id}>
                <div className="hb-card p-4 d-flex justify-content-between align-items-center gap-3">
                  <div>
                    <h6 className="fw-bold mb-0">{isSender ? c.receiver_business : c.sender_business}</h6>
                    <div className="text-muted small">
                      {isSender ? c.receiver_name : c.sender_name} • {isSender ? c.receiver_location : c.sender_location}
                    </div>
                    <span className="hb-badge-emerald mt-2"><UserCheck size={13} /> Connected</span>
                  </div>
                  <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => removeConn(c.id)}>Remove</button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {tab === 'sent' && (
        <div className="row g-3">
          {sentPending.length === 0 ? (
            <div className="col-12"><div className="hb-card p-5 text-center text-muted small">No pending sent requests.</div></div>
          ) : sentPending.map((c) => (
            <div className="col-md-6" key={c.id}>
              <div className="hb-card p-4 d-flex justify-content-between align-items-center gap-3">
                <div>
                  <h6 className="fw-bold mb-0">{c.receiver_business}</h6>
                  <div className="text-muted small">{c.receiver_name} • Pending approval</div>
                </div>
                <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => removeConn(c.id)}>Cancel</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Connect Modal */}
      {connectTarget && (
        <div className="hb-modal-backdrop" onClick={() => setConnectTarget(null)}>
          <div className="hb-modal-dialog p-4" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
            <h5 className="fw-bold mb-1">Connect with {connectTarget.business_name}</h5>
            <p className="text-muted small mb-3">Send a short note to {connectTarget.owner_name}</p>
            <form onSubmit={handleSendRequest}>
              <textarea
                className="form-control mb-3"
                rows={3}
                value={connectMessage}
                onChange={(e) => setConnectMessage(e.target.value)}
                placeholder="Introduce your business or collaboration idea..."
              />
              <div className="d-flex justify-content-end gap-2">
                <button type="button" className="btn btn-light" onClick={() => setConnectTarget(null)}>Cancel</button>
                <button type="submit" disabled={sending} className="btn btn-emerald">
                  {sending ? 'Sending...' : 'Send Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
