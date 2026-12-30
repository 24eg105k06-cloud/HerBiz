import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Check,
  Edit3,
  HandHeart,
  MapPin,
  Plus,
  Recycle,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import api, { extractErrorMessage, resolveMediaUrl } from '../services/api'

const MATERIAL_CATEGORIES = [
  ['fabric', 'Fabric & Textile Scraps'],
  ['packaging', 'Packaging & Boxes'],
  ['paper', 'Paper & Cardboard'],
  ['glass', 'Glass Jars & Bottles'],
  ['wood', 'Wood & Bamboo Offcuts'],
  ['metal', 'Metal Tins & Wire'],
  ['plastic', 'Reusable Plastic Containers'],
  ['organic', 'Organic & Botanical Waste'],
  ['other', 'Other Reusable Materials'],
]

const EMPTY_MAT = {
  title: '',
  category: 'packaging',
  quantity: '',
  unit: 'kg',
  condition: 'good',
  price_type: 'free',
  price: 0,
  location: '',
  description: '',
  status: 'available',
}

export default function GreenExchangePage() {
  const { user, isAuthenticated, isAdmin } = useAuth()
  const [tab, setTab] = useState('browse')
  const [materials, setMaterials] = useState([])
  const [interests, setInterests] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [priceType, setPriceType] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Add/Edit modal
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_MAT)
  const [imageFile, setImageFile] = useState(null)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  // Show interest modal
  const [interestTarget, setInterestTarget] = useState(null)
  const [interestForm, setInterestForm] = useState({ quantity_needed: '', message: '' })
  const [submittingInterest, setSubmittingInterest] = useState(false)

  const loadMaterials = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = {}
      if (tab === 'mine') params.mine = 'true'
      if (search.trim()) params.search = search.trim()
      if (category) params.category = category
      if (priceType) params.price_type = priceType
      const res = await api.get('/green-exchange/materials/', { params })
      setMaterials(res.data)
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load reusable materials.'))
    } finally {
      setLoading(false)
    }
  }, [tab, search, category, priceType])

  const loadInterests = useCallback(async () => {
    if (!isAuthenticated) {
      setInterests([])
      return
    }
    try {
      const res = await api.get('/green-exchange/interests/')
      setInterests(res.data)
    } catch {
      // Ignore
    }
  }, [isAuthenticated])

  useEffect(() => {
    const t = setTimeout(loadMaterials, 220)
    return () => clearTimeout(t)
  }, [loadMaterials])

  useEffect(() => {
    loadInterests()
  }, [loadInterests])

  const openCreate = () => {
    setEditing(null)
    setForm({ ...EMPTY_MAT, location: user?.location || '' })
    setImageFile(null)
    setFormError('')
    setModalOpen(true)
  }

  const openEdit = (m) => {
    setEditing(m)
    setForm({
      title: m.title,
      category: m.category,
      quantity: m.quantity,
      unit: m.unit,
      condition: m.condition,
      price_type: m.price_type,
      price: m.price,
      location: m.location,
      description: m.description,
      status: m.status,
    })
    setImageFile(null)
    setFormError('')
    setModalOpen(true)
  }

  const saveMaterial = async (e) => {
    e.preventDefault()
    setFormError('')
    if (!form.title.trim() || !form.quantity || Number(form.quantity) <= 0) {
      setFormError('Please provide a material name and positive quantity.')
      return
    }
    setSaving(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => fd.append(k, v))
      if (imageFile) fd.append('image', imageFile)
      if (editing) {
        await api.patch(`/green-exchange/materials/${editing.id}/`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
      } else {
        await api.post('/green-exchange/materials/', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
      }
      setModalOpen(false)
      await loadMaterials()
    } catch (err) {
      setFormError(extractErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const deleteMaterial = async (m) => {
    if (!window.confirm(`Delete "${m.title}"?`)) return
    try {
      await api.delete(`/green-exchange/materials/${m.id}/`)
      await loadMaterials()
    } catch (err) {
      alert(extractErrorMessage(err))
    }
  }

  const sendInterest = async (e) => {
    e.preventDefault()
    if (!interestTarget || !interestForm.message.trim()) return
    setSubmittingInterest(true)
    try {
      await api.post('/green-exchange/interests/', {
        material: interestTarget.id,
        quantity_needed: interestForm.quantity_needed,
        message: interestForm.message.trim(),
      })
      setInterestTarget(null)
      setInterestForm({ quantity_needed: '', message: '' })
      await Promise.all([loadMaterials(), loadInterests()])
    } catch (err) {
      alert(extractErrorMessage(err))
    } finally {
      setSubmittingInterest(false)
    }
  }

  const respondInterest = async (interestId, status) => {
    try {
      await api.patch(`/green-exchange/interests/${interestId}/`, { status })
      await Promise.all([loadMaterials(), loadInterests()])
    } catch (err) {
      alert(extractErrorMessage(err))
    }
  }

  const receivedInterests = interests.filter((i) => i.material_owner_id === user?.id)
  const sentInterests = interests.filter((i) => i.interested_user === user?.id)

  return (
    <div className="container py-4 py-lg-5">
      <div className="hb-page-header mb-4 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
        <div className="position-relative" style={{ zIndex: 2 }}>
          <span className="hb-badge-gold mb-2">
            <Recycle size={13} /> Circular Economy Marketplace
          </span>
          <h2 className="fw-bold mb-1">Green Exchange</h2>
          <p className="mb-0 small" style={{ color: 'rgba(248,245,236,0.86)' }}>
            Share, swap, or source unused fabrics, packaging boxes, glass jars, and craft materials to cut costs and waste.
          </p>
        </div>
        {isAuthenticated ? (
          <button
            type="button"
            className="btn btn-gold d-inline-flex align-items-center gap-2 position-relative"
            style={{ zIndex: 2 }}
            onClick={openCreate}
          >
            <Plus size={18} /> List Material
          </button>
        ) : (
          <Link to="/login" className="btn btn-gold position-relative" style={{ zIndex: 2 }}>
            Sign in to List
          </Link>
        )}
      </div>

      {/* Tabs */}
      <div className="d-flex flex-wrap gap-2 mb-4">
        <button type="button" className={`hb-pill ${tab === 'browse' ? 'active' : ''}`} onClick={() => setTab('browse')}>
          Browse Materials
        </button>
        {isAuthenticated && (
          <>
            <button type="button" className={`hb-pill ${tab === 'mine' ? 'active' : ''}`} onClick={() => setTab('mine')}>
              My Listings
            </button>
            <button type="button" className={`hb-pill ${tab === 'interests' ? 'active' : ''}`} onClick={() => setTab('interests')}>
              Interests ({receivedInterests.length + sentInterests.length})
            </button>
          </>
        )}
      </div>

      {tab !== 'interests' && (
        <>
          <div className="hb-card p-3 mb-4">
            <div className="row g-3 align-items-center">
              <div className="col-lg-5">
                <div className="input-group">
                  <span className="input-group-text bg-cream border-end-0">
                    <Search size={16} className="text-emerald" />
                  </span>
                  <input
                    className="form-control border-start-0"
                    placeholder="Search fabric scraps, boxes, glass jars..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>
              <div className="col-sm-6 col-lg-4">
                <select className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
                  <option value="">All Material Types</option>
                  {MATERIAL_CATEGORIES.map(([v, l]) => <option value={v} key={v}>{l}</option>)}
                </select>
              </div>
              <div className="col-sm-6 col-lg-3">
                <select className="form-select" value={priceType} onChange={(e) => setPriceType(e.target.value)}>
                  <option value="">Any Exchange Type</option>
                  <option value="free">Free Pickup</option>
                  <option value="exchange">Swap / Exchange</option>
                  <option value="nominal">Nominal Cost</option>
                </select>
              </div>
            </div>
          </div>

          {error && <div className="alert alert-danger rounded-3">{error}</div>}

          {loading ? (
            <div className="text-center py-5"><div className="hb-spinner mx-auto" /></div>
          ) : materials.length === 0 ? (
            <div className="hb-card p-5 text-center text-muted small">
              No reusable material listings found. Try changing filters or list your surplus materials!
            </div>
          ) : (
            <div className="row g-4">
              {materials.map((m) => {
                const isOwner = isAuthenticated && (user.id === m.owner_id || isAdmin)
                return (
                  <div className="col-md-6 col-lg-4" key={m.id}>
                    <div className="hb-card hb-card-hover h-100 d-flex flex-column overflow-hidden">
                      <div className="position-relative">
                        {m.image ? (
                          <img src={resolveMediaUrl(m.image)} alt={m.title} className="hb-product-img" />
                        ) : (
                          <div className="hb-product-img d-flex align-items-center justify-content-center text-emerald">
                            <Recycle size={40} opacity={0.4} />
                          </div>
                        )}
                        <span
                          className="position-absolute top-0 start-0 m-2 badge rounded-pill"
                          style={{ background: '#145C46', color: '#fff', fontSize: '0.72rem' }}
                        >
                          {m.price_type === 'nominal' ? `₹${m.price}` : m.price_type_display}
                        </span>
                        <span
                          className={`position-absolute top-0 end-0 m-2 badge rounded-pill ${
                            m.status === 'available' ? 'bg-success' : m.status === 'reserved' ? 'bg-warning text-dark' : 'bg-secondary'
                          }`}
                          style={{ fontSize: '0.7rem' }}
                        >
                          {m.status_display}
                        </span>
                      </div>

                      <div className="p-3 d-flex flex-column flex-grow-1">
                        <div className="d-flex justify-content-between small text-muted mb-1">
                          <span>{m.category_display}</span>
                          <span className="fw-semibold text-emerald">{m.quantity} {m.unit}</span>
                        </div>
                        <h6 className="fw-bold mb-1">{m.title}</h6>
                        <div className="text-muted small mb-2">
                          by {m.owner_business} • {m.condition_display}
                        </div>
                        <p className="text-muted small flex-grow-1 mb-2">{m.description}</p>
                        {m.location && (
                          <div className="text-muted small mb-3">
                            <MapPin size={12} className="me-1" />{m.location}
                          </div>
                        )}

                        <div className="d-flex gap-2 mt-auto">
                          {isOwner ? (
                            <>
                              <button type="button" className="btn btn-outline-emerald btn-sm flex-grow-1" onClick={() => openEdit(m)}>
                                <Edit3 size={14} className="me-1" /> Edit
                              </button>
                              <button type="button" className="btn btn-outline-danger btn-sm px-2" onClick={() => deleteMaterial(m)}>
                                <Trash2 size={14} />
                              </button>
                            </>
                          ) : !isAuthenticated ? (
                            <Link to="/login" className="btn btn-outline-emerald btn-sm w-100">
                              Sign in to Show Interest
                            </Link>
                          ) : m.user_has_interest ? (
                            <span className="btn btn-sm w-100 bg-emerald-soft text-emerald fw-semibold">
                              ✓ Interest Sent
                            </span>
                          ) : (
                            <button
                              type="button"
                              className="btn btn-emerald btn-sm w-100 d-inline-flex align-items-center justify-content-center gap-1"
                              onClick={() => {
                                setInterestTarget(m)
                                setInterestForm({ quantity_needed: '', message: '' })
                              }}
                            >
                              <HandHeart size={15} /> Show Interest
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}

      {tab === 'interests' && (
        <div className="row g-4">
          <div className="col-lg-6">
            <h5 className="fw-bold mb-3">Received on My Listings</h5>
            {receivedInterests.length === 0 ? (
              <div className="hb-card p-4 text-muted small">No interest requests received yet.</div>
            ) : receivedInterests.map((item) => (
              <div key={item.id} className="hb-card p-3 mb-3">
                <div className="d-flex justify-content-between mb-1">
                  <span className="fw-bold small">{item.material_title}</span>
                  <span className="badge rounded-pill bg-secondary text-uppercase" style={{ fontSize: '0.68rem' }}>{item.status}</span>
                </div>
                <div className="small text-muted mb-1">
                  From <strong>{item.interested_user_business}</strong> ({item.interested_user_email})
                  {item.quantity_needed && ` • Needs: ${item.quantity_needed}`}
                </div>
                <p className="small bg-cream p-2 rounded-2 mb-2">{item.message}</p>
                {item.status === 'pending' && (
                  <div className="d-flex gap-2">
                    <button type="button" className="btn btn-emerald btn-sm" onClick={() => respondInterest(item.id, 'accepted')}>
                      <Check size={14} className="me-1" /> Accept & Reserve
                    </button>
                    <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => respondInterest(item.id, 'declined')}>
                      Decline
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="col-lg-6">
            <h5 className="fw-bold mb-3">Interests I Sent</h5>
            {sentInterests.length === 0 ? (
              <div className="hb-card p-4 text-muted small">You haven&apos;t requested any materials yet.</div>
            ) : sentInterests.map((item) => (
              <div key={item.id} className="hb-card p-3 mb-3">
                <div className="d-flex justify-content-between mb-1">
                  <span className="fw-bold small">{item.material_title}</span>
                  <span className={`badge rounded-pill ${item.status === 'accepted' ? 'bg-success' : item.status === 'declined' ? 'bg-danger' : 'bg-warning text-dark'}`}>
                    {item.status}
                  </span>
                </div>
                {item.quantity_needed && <div className="small text-muted">Requested: {item.quantity_needed}</div>}
                <p className="small text-muted mb-0">{item.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add/Edit Material Modal */}
      {modalOpen && (
        <div className="hb-modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="hb-modal-dialog p-4" onClick={(e) => e.stopPropagation()}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">{editing ? 'Edit Material Listing' : 'Add Reusable Material'}</h5>
              <button type="button" className="btn btn-sm btn-light rounded-circle p-1" onClick={() => setModalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            {formError && <div className="alert alert-danger py-2 small rounded-3">{formError}</div>}
            <form onSubmit={saveMaterial}>
              <div className="row g-3">
                <div className="col-12">
                  <label className="form-label small fw-semibold">Material Name *</label>
                  <input className="form-control" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Surplus Cotton Fabric Offcuts" />
                </div>
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold">Category</label>
                  <select className="form-select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                    {MATERIAL_CATEGORIES.map(([v, l]) => <option value={v} key={v}>{l}</option>)}
                  </select>
                </div>
                <div className="col-sm-3">
                  <label className="form-label small fw-semibold">Quantity *</label>
                  <input type="number" min="0.1" step="0.1" required className="form-control" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
                </div>
                <div className="col-sm-3">
                  <label className="form-label small fw-semibold">Unit</label>
                  <input className="form-control" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} placeholder="kg / pieces" />
                </div>
                <div className="col-sm-4">
                  <label className="form-label small fw-semibold">Condition</label>
                  <select className="form-select" value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })}>
                    <option value="new">Unused / New</option>
                    <option value="like_new">Like New</option>
                    <option value="good">Good</option>
                    <option value="usable">Craft Grade</option>
                  </select>
                </div>
                <div className="col-sm-4">
                  <label className="form-label small fw-semibold">Exchange Type</label>
                  <select className="form-select" value={form.price_type} onChange={(e) => setForm({ ...form, price_type: e.target.value })}>
                    <option value="free">Free Pickup</option>
                    <option value="exchange">Swap / Exchange</option>
                    <option value="nominal">Nominal Cost</option>
                  </select>
                </div>
                <div className="col-sm-4">
                  <label className="form-label small fw-semibold">Price (₹)</label>
                  <input type="number" min="0" className="form-control" disabled={form.price_type !== 'nominal'} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
                </div>
                <div className="col-sm-8">
                  <label className="form-label small fw-semibold">Pickup Location</label>
                  <input className="form-control" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="City, State" />
                </div>
                <div className="col-sm-4">
                  <label className="form-label small fw-semibold">Status</label>
                  <select className="form-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    <option value="available">Available</option>
                    <option value="reserved">Reserved</option>
                    <option value="exchanged">Exchanged</option>
                  </select>
                </div>
                <div className="col-12">
                  <label className="form-label small fw-semibold">Description *</label>
                  <textarea className="form-control" rows={3} required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </div>
                <div className="col-12">
                  <label className="form-label small fw-semibold">Photo</label>
                  <input type="file" accept="image/*" className="form-control" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
                </div>
              </div>
              <div className="d-flex justify-content-end gap-2 mt-4">
                <button type="button" className="btn btn-light" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" disabled={saving} className="btn btn-emerald">
                  {saving ? 'Saving...' : editing ? 'Save Changes' : 'Post Material'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Show Interest Modal */}
      {interestTarget && (
        <div className="hb-modal-backdrop" onClick={() => setInterestTarget(null)}>
          <div className="hb-modal-dialog p-4" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
            <h5 className="fw-bold mb-1">Show Interest</h5>
            <p className="text-muted small mb-3">
              Requesting <strong>{interestTarget.title}</strong> from {interestTarget.owner_business}
            </p>
            <form onSubmit={sendInterest}>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Quantity Needed (optional)</label>
                <input
                  className="form-control"
                  value={interestForm.quantity_needed}
                  onChange={(e) => setInterestForm({ ...interestForm, quantity_needed: e.target.value })}
                  placeholder={`e.g. 2 ${interestTarget.unit}`}
                />
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Message *</label>
                <textarea
                  className="form-control"
                  rows={3}
                  required
                  value={interestForm.message}
                  onChange={(e) => setInterestForm({ ...interestForm, message: e.target.value })}
                  placeholder="Share how you plan to reuse this material or propose a swap..."
                />
              </div>
              <div className="d-flex justify-content-end gap-2">
                <button type="button" className="btn btn-light" onClick={() => setInterestTarget(null)}>Cancel</button>
                <button type="submit" disabled={submittingInterest} className="btn btn-emerald">
                  {submittingInterest ? 'Sending...' : 'Send Interest'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
