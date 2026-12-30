import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  Edit3,
  Eye,
  MapPin,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import api, { extractErrorMessage, resolveMediaUrl } from '../services/api'

const REQUIRED_CATEGORY_NAMES = [
  'Handmade & Crafts',
  'Fashion & Textiles',
  'Homemade Food & Spices',
  'Organic Beauty & Wellness',
  'Home Decor & Candles',
  'Jewellery & Accessories',
  'Eco-Friendly & Sustainable',
  'Creative & Digital Services',
  'Other',
]

const EMPTY_FORM = {
  name: '',
  category: '',
  description: '',
  price: '',
  stock_quantity: 10,
  unit: 'piece',
  is_active: true,
}

export default function MarketplacePage() {
  const { user, isAuthenticated, isEntrepreneur, isAdmin } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()

  const [tab, setTab] = useState(searchParams.get('tab') === 'mine' ? 'mine' : 'all')
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [ordering, setOrdering] = useState('-created_at')
  const [error, setError] = useState('')

  // Product modal
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  const canCreate = isEntrepreneur || isAdmin

  const loadCategories = useCallback(async () => {
    try {
      const res = await api.get('/marketplace/categories/')
      const list = Array.isArray(res.data) ? res.data : (res.data?.results || [])
      setCategories(list)
      return list
    } catch {
      return []
    }
  }, [])

  useEffect(() => {
    loadCategories()
  }, [loadCategories])

  useEffect(() => {
    if (searchParams.get('action') === 'new' && canCreate) {
      openCreateModal()
      searchParams.delete('action')
      setSearchParams(searchParams, { replace: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canCreate])

  const loadProducts = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = { ordering }
      if (tab === 'mine') params.mine = 'true'
      if (search.trim()) params.search = search.trim()
      if (selectedCategory) params.category = selectedCategory
      const res = await api.get('/marketplace/products/', { params })
      setProducts(res.data.results || res.data)
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not load marketplace products.'))
    } finally {
      setLoading(false)
    }
  }, [tab, search, selectedCategory, ordering])

  useEffect(() => {
    const t = setTimeout(loadProducts, 220)
    return () => clearTimeout(t)
  }, [loadProducts])

  const openCreateModal = () => {
    setEditing(null)
    setForm({ ...EMPTY_FORM })
    setImageFile(null)
    setImagePreview('')
    setFormError('')
    setModalOpen(true)
    if (categories.length === 0) {
      loadCategories()
    }
  }

  const openEditModal = (product) => {
    setEditing(product)
    setForm({
      name: product.name,
      category: product.category || '',
      description: product.description,
      price: product.price,
      stock_quantity: product.stock_quantity,
      unit: product.unit || 'piece',
      is_active: product.is_active,
    })
    setImageFile(null)
    setImagePreview(resolveMediaUrl(product.image))
    setFormError('')
    setModalOpen(true)
    if (categories.length === 0) {
      loadCategories()
    }
  }

  const modalCategories = [
    ...REQUIRED_CATEGORY_NAMES
      .map((name) => categories.find((c) => c.name === name))
      .filter(Boolean),
    ...categories.filter(
      (c) =>
        !REQUIRED_CATEGORY_NAMES.includes(c.name) &&
        editing &&
        String(c.id) === String(editing.category)
    ),
  ]

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setFormError('')
    if (!form.name.trim() || !form.price || Number(form.price) <= 0) {
      setFormError('Please provide a valid product name and price greater than 0.')
      return
    }
    setSaving(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => {
        if (v !== '' && v !== null && v !== undefined) fd.append(k, v)
      })
      if (imageFile) fd.append('image', imageFile)

      if (editing) {
        await api.patch(`/marketplace/products/${editing.id}/`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
      } else {
        await api.post('/marketplace/products/', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
      }
      setModalOpen(false)
      await loadProducts()
    } catch (err) {
      setFormError(extractErrorMessage(err, 'Failed to save product.'))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return
    try {
      await api.delete(`/marketplace/products/${product.id}/`)
      await loadProducts()
    } catch (err) {
      alert(extractErrorMessage(err))
    }
  }

  return (
    <div className="container py-4 py-lg-5">
      {/* Header */}
      <div className="hb-page-header mb-4 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
        <div className="position-relative" style={{ zIndex: 2 }}>
          <span className="hb-badge-gold mb-2">
            <ShoppingBag size={13} /> Digital Marketplace
          </span>
          <h2 className="fw-bold mb-1">Discover Women-Owned Products</h2>
          <p className="mb-0 small" style={{ color: 'rgba(248,245,236,0.86)' }}>
            Browse authentic handcrafted goods and enquire directly with independent entrepreneurs.
          </p>
        </div>

        {canCreate && (
          <button
            type="button"
            className="btn btn-gold d-inline-flex align-items-center gap-2 position-relative"
            style={{ zIndex: 2 }}
            onClick={openCreateModal}
          >
            <Plus size={18} /> Add New Product
          </button>
        )}
      </div>

      {/* Tabs + Controls */}
      <div className="hb-card p-3 mb-4">
        <div className="row g-3 align-items-center">
          <div className="col-lg-5">
            <div className="input-group">
              <span className="input-group-text bg-cream border-end-0">
                <Search size={16} className="text-emerald" />
              </span>
              <input
                className="form-control border-start-0"
                placeholder="Search products, brands, or categories..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="col-sm-6 col-lg-3">
            <select className="form-select" value={ordering} onChange={(e) => setOrdering(e.target.value)}>
              <option value="-created_at">Sort: Newest First</option>
              <option value="popular">Sort: Most Viewed</option>
              <option value="price">Sort: Price Low → High</option>
              <option value="-price">Sort: Price High → Low</option>
              <option value="name">Sort: Name A → Z</option>
            </select>
          </div>

          <div className="col-sm-6 col-lg-4 d-flex justify-content-sm-end gap-2">
            <button
              type="button"
              className={`hb-pill ${tab === 'all' ? 'active' : ''}`}
              onClick={() => setTab('all')}
            >
              All Products
            </button>
            {canCreate && (
              <button
                type="button"
                className={`hb-pill ${tab === 'mine' ? 'active' : ''}`}
                onClick={() => setTab('mine')}
              >
                My Listings
              </button>
            )}
          </div>
        </div>

        {/* Category filter pills */}
        <div className="d-flex flex-wrap gap-2 mt-3 pt-3 border-top">
          <button
            type="button"
            className={`hb-pill ${selectedCategory === '' ? 'active' : ''}`}
            onClick={() => setSelectedCategory('')}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              type="button"
              key={cat.id}
              className={`hb-pill ${String(selectedCategory) === String(cat.id) ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat.id)}
            >
              {cat.name} {cat.products_count > 0 && <span className="opacity-75">({cat.products_count})</span>}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="alert alert-danger d-flex align-items-center gap-2 rounded-3">
          <AlertCircle size={16} /> {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-5">
          <div className="hb-spinner mx-auto mb-3" />
          <p className="text-muted small">Loading products...</p>
        </div>
      ) : products.length === 0 ? (
        <div className="hb-card p-5 text-center">
          <ShoppingBag size={36} className="text-emerald mb-2 opacity-50" />
          <h5 className="fw-semibold">No products found</h5>
          <p className="text-muted small mb-3">
            {tab === 'mine'
              ? 'You have not added any listings yet. Click "Add New Product" to showcase your work.'
              : 'Try adjusting your search or category filter.'}
          </p>
          {canCreate && tab === 'mine' && (
            <button type="button" className="btn btn-emerald btn-sm" onClick={openCreateModal}>
              <Plus size={15} className="me-1" /> Add Your First Product
            </button>
          )}
        </div>
      ) : (
        <div className="row g-4">
          {products.map((p) => {
            const isOwner = isAuthenticated && (user.id === p.seller_id || isAdmin)
            return (
              <div className="col-sm-6 col-lg-4 col-xl-3" key={p.id}>
                <div className="hb-card hb-card-hover h-100 d-flex flex-column overflow-hidden">
                  <Link to={`/marketplace/${p.id}`} className="position-relative d-block">
                    {p.image ? (
                      <img src={resolveMediaUrl(p.image)} alt={p.name} className="hb-product-img" />
                    ) : (
                      <div className="hb-product-img d-flex align-items-center justify-content-center text-emerald">
                        <ShoppingBag size={36} opacity={0.4} />
                      </div>
                    )}
                    <span
                      className="position-absolute top-0 start-0 m-2 badge rounded-pill"
                      style={{ background: 'rgba(255,255,255,0.92)', color: '#145C46', fontSize: '0.72rem' }}
                    >
                      {p.category_name}
                    </span>
                    {!p.is_active && (
                      <span className="position-absolute top-0 end-0 m-2 badge bg-secondary rounded-pill">
                        Hidden
                      </span>
                    )}
                  </Link>

                  <div className="p-3 d-flex flex-column flex-grow-1">
                    <div className="text-muted small text-truncate mb-1">
                      {p.seller_business}
                    </div>
                    <Link to={`/marketplace/${p.id}`} className="text-decoration-none text-dark">
                      <h6 className="fw-bold mb-1 text-truncate" title={p.name}>{p.name}</h6>
                    </Link>
                    <p className="text-muted small mb-3 flex-grow-1" style={{
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}>
                      {p.description}
                    </p>

                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <div>
                        <span className="fs-5 fw-bold text-emerald">₹{Number(p.price).toLocaleString('en-IN')}</span>
                        <span className="text-muted" style={{ fontSize: '0.72rem' }}> / {p.unit}</span>
                      </div>
                      <span className="text-muted small d-inline-flex align-items-center gap-1">
                        <Eye size={13} /> {p.views_count}
                      </span>
                    </div>

                    {p.seller_location && (
                      <div className="text-muted mb-3 d-flex align-items-center gap-1" style={{ fontSize: '0.74rem' }}>
                        <MapPin size={12} /> {p.seller_location}
                      </div>
                    )}

                    <div className="d-flex gap-2 mt-auto">
                      <Link to={`/marketplace/${p.id}`} className="btn btn-emerald btn-sm flex-grow-1">
                        View & Enquire
                      </Link>
                      {isOwner && (
                        <>
                          <button
                            type="button"
                            className="btn btn-outline-emerald btn-sm px-2"
                            title="Edit product"
                            onClick={() => openEditModal(p)}
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline-danger btn-sm px-2"
                            style={{ borderRadius: 10 }}
                            title="Delete product"
                            onClick={() => handleDelete(p)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="hb-modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="hb-modal-dialog p-4" onClick={(e) => e.stopPropagation()}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">{editing ? 'Edit Product' : 'Add New Product'}</h5>
              <button type="button" className="btn btn-sm btn-light rounded-circle p-1" onClick={() => setModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            {formError && (
              <div className="alert alert-danger py-2 small rounded-3">{formError}</div>
            )}

            <form onSubmit={handleSave}>
              <div className="row g-3">
                <div className="col-12">
                  <label className="form-label small fw-semibold">Product Name *</label>
                  <input
                    className="form-control"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Handmade Rose & Saffron Soy Candle"
                  />
                </div>
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold">Category *</label>
                  <select
                    className="form-select"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    required
                  >
                    <option value="">Select category</option>
                    {modalCategories.map((c) => (
                      <option value={c.id} key={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold">Price (₹) *</label>
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    required
                    className="form-control"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="499"
                  />
                </div>
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold">Available Stock</label>
                  <input
                    type="number"
                    min="0"
                    className="form-control"
                    value={form.stock_quantity}
                    onChange={(e) => setForm({ ...form, stock_quantity: e.target.value })}
                  />
                </div>
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold">Unit</label>
                  <input
                    className="form-control"
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    placeholder="piece / set / 250g jar"
                  />
                </div>
                <div className="col-12">
                  <label className="form-label small fw-semibold">Description *</label>
                  <textarea
                    className="form-control"
                    rows={3}
                    required
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Describe ingredients, dimensions, craft story, or gifting options..."
                  />
                </div>
                <div className="col-12">
                  <label className="form-label small fw-semibold">Product Photo (Pillow supported)</label>
                  <input type="file" accept="image/*" className="form-control" onChange={handleFileChange} />
                  {imagePreview && (
                    <img src={imagePreview} alt="Preview" className="mt-2 rounded-3 border object-fit-cover" style={{ width: '100%', maxHeight: 160 }} />
                  )}
                </div>
                <div className="col-12">
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="prodActive"
                      checked={form.is_active}
                      onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                    />
                    <label className="form-check-label small" htmlFor="prodActive">
                      Visible to customers in the Digital Marketplace
                    </label>
                  </div>
                </div>
              </div>

              <div className="d-flex justify-content-end gap-2 mt-4">
                <button type="button" className="btn btn-light" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" disabled={saving} className="btn btn-emerald">
                  {saving ? 'Saving...' : editing ? 'Update Product' : 'Publish Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
