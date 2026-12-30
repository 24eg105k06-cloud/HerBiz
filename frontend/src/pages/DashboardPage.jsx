import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  AlertTriangle,
  ArrowRight,
  Calculator,
  Eye,
  Info,
  Megaphone,
  MessageSquare,
  Package,
  Plus,
  Recycle,
  Send,
  Stethoscope,
  Users,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import api, { extractErrorMessage, resolveMediaUrl } from '../services/api'

const PIE_COLORS = ['#145C46', '#C89D3C', '#5C6F67']

export default function DashboardPage() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [replyTarget, setReplyTarget] = useState(null)
  const [replyText, setReplyText] = useState('')
  const [replyStatus, setReplyStatus] = useState('responded')
  const [savingReply, setSavingReply] = useState(false)

  const loadDashboard = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api.get('/dashboard/summary/')
      setData(res.data)
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load dashboard analytics.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  const submitReply = async (e) => {
    e.preventDefault()
    if (!replyTarget) return
    setSavingReply(true)
    try {
      await api.patch(`/marketplace/enquiries/${replyTarget.id}/`, {
        seller_reply: replyText,
        status: replyStatus,
      })
      setReplyTarget(null)
      setReplyText('')
      await loadDashboard()
    } catch (err) {
      alert(extractErrorMessage(err))
    } finally {
      setSavingReply(false)
    }
  }

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="hb-spinner mx-auto mb-3" />
        <p className="text-muted small">Loading your live dashboard metrics...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger rounded-4">{error}</div>
      </div>
    )
  }

  const m = data?.metrics || {}
  const role = data?.role

  return (
    <div className="container py-4 py-lg-5">
      {/* Header */}
      <div className="hb-page-header mb-4 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
        <div className="position-relative" style={{ zIndex: 2 }}>
          <div className="d-flex flex-wrap gap-2 mb-2">
            <span className="hb-badge-gold text-uppercase" style={{ fontSize: '0.7rem' }}>
              {role} Workspace
            </span>
            {data?.is_demo_account && (
              <span className="badge rounded-pill bg-white text-emerald" style={{ fontSize: '0.7rem' }}>
                Demo Account Data
              </span>
            )}
          </div>
          <h2 className="fw-bold mb-1">
            Welcome back, {user?.first_name || user?.username}!
          </h2>
          <p className="mb-0 small" style={{ color: 'rgba(248,245,236,0.86)' }}>
            {role === 'entrepreneur' && user?.entrepreneur_profile?.business_name
              ? `${user.entrepreneur_profile.business_name} — Live snapshot directly from the HERBIZ database.`
              : 'Live activity snapshot directly from the HERBIZ database.'}
          </p>
        </div>

        {role === 'entrepreneur' && (
          <div className="d-flex flex-wrap gap-2 position-relative" style={{ zIndex: 2 }}>
            <Link to="/marketplace?action=new" className="btn btn-gold btn-sm d-inline-flex align-items-center gap-1">
              <Plus size={16} /> Add Product
            </Link>
            <Link to="/marketing" className="btn btn-light btn-sm text-emerald fw-semibold d-inline-flex align-items-center gap-1">
              <Megaphone size={15} /> Promote
            </Link>
          </div>
        )}
      </div>

      {/* Transparency note for sales */}
      {role === 'entrepreneur' && data?.sales_tracking_note && (
        <div className="hb-gold-panel p-3 mb-4 d-flex align-items-start gap-2 small">
          <Info size={18} className="text-gold flex-shrink-0 mt-1" />
          <div>
            <strong>Data Transparency:</strong> {data.sales_tracking_note}
          </div>
        </div>
      )}

      {/* ENTREPRENEUR VIEW */}
      {role === 'entrepreneur' && (
        <>
          <div className="row g-3 mb-4">
            {[
              { label: 'Total Products', value: m.total_products, sub: `${m.active_products} active`, icon: Package, cls: '' },
              { label: 'Product Enquiries', value: m.total_enquiries, sub: `${m.new_enquiries} awaiting reply`, icon: MessageSquare, cls: 'gold' },
              { label: 'Total Listing Views', value: m.total_views, sub: 'Marketplace impressions', icon: Eye, cls: '' },
              { label: 'HER Connections', value: m.accepted_connections, sub: `${m.pending_connections} pending requests`, icon: Users, cls: 'gold' },
            ].map((card) => {
              const Icon = card.icon
              return (
                <div className="col-6 col-lg-3" key={card.label}>
                  <div className="hb-card p-3 p-md-4 h-100">
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <div className={`hb-icon-box ${card.cls}`} style={{ width: 42, height: 42 }}>
                        <Icon size={20} />
                      </div>
                    </div>
                    <div className="fs-2 fw-bold text-emerald lh-1 mb-1">{card.value ?? 0}</div>
                    <div className="fw-semibold small">{card.label}</div>
                    <div className="text-muted" style={{ fontSize: '0.76rem' }}>{card.sub}</div>
                  </div>
                </div>
              )
            })}
          </div>

          {m.low_stock_products > 0 && (
            <div className="alert alert-warning d-flex align-items-center justify-content-between flex-wrap gap-2 rounded-4 small mb-4">
              <span className="d-flex align-items-center gap-2">
                <AlertTriangle size={16} />
                You have <strong>{m.low_stock_products}</strong> active product(s) with low stock (5 units or fewer).
              </span>
              <Link to="/marketplace?tab=mine" className="fw-semibold text-dark">
                Manage Inventory →
              </Link>
            </div>
          )}

          {/* Charts */}
          <div className="row g-4 mb-4">
            <div className="col-lg-7">
              <div className="hb-card p-4 h-100">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div>
                    <h5 className="fw-bold mb-0">Monthly Business Activity</h5>
                    <p className="text-muted small mb-0">Enquiries received & new listings created (last 6 months)</p>
                  </div>
                </div>
                <div style={{ width: '100%', height: 270 }}>
                  <ResponsiveContainer>
                    <BarChart data={data.monthly_activity || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(20,92,70,0.08)" />
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="enquiries" name="Enquiries" fill="#145C46" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="listings" name="New Listings" fill="#C89D3C" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="hb-card p-4 h-100">
                <h5 className="fw-bold mb-0">Enquiry Status</h5>
                <p className="text-muted small mb-3">Track follow-ups across customer requests</p>
                {m.total_enquiries > 0 ? (
                  <div style={{ width: '100%', height: 270 }}>
                    <ResponsiveContainer>
                      <PieChart>
                        <Pie
                          data={data.enquiry_status}
                          dataKey="count"
                          nameKey="status"
                          cx="50%"
                          cy="48%"
                          innerRadius={58}
                          outerRadius={92}
                          paddingAngle={3}
                        >
                          {data.enquiry_status.map((entry, idx) => (
                            <Cell key={entry.status} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="text-center py-5 text-muted small">
                    No customer enquiries yet. Promote your products using the Marketing Assistant!
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Product Performance + Quick Actions */}
          <div className="row g-4 mb-4">
            <div className="col-lg-8">
              <div className="hb-card p-4 h-100">
                <h5 className="fw-bold mb-0">Product Performance (Views vs Enquiries)</h5>
                <p className="text-muted small mb-3">Top 6 products sorted by marketplace views</p>
                {data.product_performance?.length > 0 ? (
                  <div style={{ width: '100%', height: 260 }}>
                    <ResponsiveContainer>
                      <BarChart data={data.product_performance} layout="vertical" margin={{ left: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(20,92,70,0.08)" />
                        <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
                        <YAxis type="category" dataKey="name" width={140} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="views" name="Views" fill="#145C46" radius={[0, 6, 6, 0]} />
                        <Bar dataKey="enquiries" name="Enquiries" fill="#C89D3C" radius={[0, 6, 6, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="text-center py-5 text-muted small">
                    Add your first product to start tracking performance.
                  </div>
                )}
              </div>
            </div>

            <div className="col-lg-4">
              <div className="hb-card p-4 h-100">
                <h5 className="fw-bold mb-3">Quick Actions</h5>
                <div className="d-flex flex-column gap-2">
                  {[
                    { to: '/marketplace?tab=mine', icon: Package, label: 'Manage My Products', sub: `${m.total_products} listed` },
                    { to: '/profit-calculator', icon: Calculator, label: 'Calculate Profit Margin', sub: 'Check break-even' },
                    { to: '/business-doctor', icon: Stethoscope, label: 'Run Business Doctor', sub: 'Rule-based guidance' },
                    { to: '/marketing', icon: Megaphone, label: 'Generate Captions & Ads', sub: 'Marketing Assistant' },
                    { to: '/green-exchange', icon: Recycle, label: 'Green Exchange', sub: `${m.material_interests_received} material interest(s)` },
                  ].map((qa) => {
                    const Icon = qa.icon
                    return (
                      <Link
                        key={qa.to}
                        to={qa.to}
                        className="d-flex align-items-center justify-content-between p-2 rounded-3 text-decoration-none border"
                        style={{ background: '#F8F5EC' }}
                      >
                        <div className="d-flex align-items-center gap-2">
                          <div className="hb-icon-box" style={{ width: 34, height: 34 }}>
                            <Icon size={16} />
                          </div>
                          <div>
                            <div className="fw-semibold small text-dark">{qa.label}</div>
                            <div className="text-muted" style={{ fontSize: '0.73rem' }}>{qa.sub}</div>
                          </div>
                        </div>
                        <ArrowRight size={15} className="text-emerald" />
                      </Link>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Recent Listings & Enquiries */}
          <div className="row g-4">
            <div className="col-lg-6">
              <div className="hb-card p-4 h-100">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5 className="fw-bold mb-0">Recent Listings</h5>
                  <Link to="/marketplace?tab=mine" className="small fw-semibold">View all →</Link>
                </div>
                {data.recent_listings?.length ? (
                  <div className="d-flex flex-column gap-2">
                    {data.recent_listings.map((p) => (
                      <Link
                        to={`/marketplace/${p.id}`}
                        key={p.id}
                        className="d-flex align-items-center gap-3 p-2 rounded-3 border text-decoration-none text-dark"
                      >
                        <img
                          src={resolveMediaUrl(p.image) || ''}
                          alt={p.name}
                          className="rounded-3 object-fit-cover bg-emerald-soft"
                          style={{ width: 52, height: 52 }}
                          onError={(e) => { e.currentTarget.style.visibility = 'hidden' }}
                        />
                        <div className="flex-grow-1 min-w-0">
                          <div className="fw-semibold small text-truncate">{p.name}</div>
                          <div className="text-muted" style={{ fontSize: '0.76rem' }}>
                            ₹{p.price} • Stock: {p.stock_quantity} • {p.views_count} views
                          </div>
                        </div>
                        <span className="hb-badge-emerald">{p.enquiries_count} enq</span>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted small mb-0">No products yet. Add one from the Marketplace!</p>
                )}
              </div>
            </div>

            <div className="col-lg-6">
              <div className="hb-card p-4 h-100">
                <h5 className="fw-bold mb-3">Recent Customer Enquiries</h5>
                {data.recent_enquiries?.length ? (
                  <div className="d-flex flex-column gap-2">
                    {data.recent_enquiries.map((enq) => (
                      <div key={enq.id} className="p-3 rounded-3 border bg-cream">
                        <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
                          <div>
                            <span className="fw-semibold small">{enq.name}</span>
                            <span className="text-muted small"> • {enq.product_name} (Qty: {enq.quantity})</span>
                          </div>
                          <span
                            className={`badge rounded-pill ${
                              enq.status === 'new'
                                ? 'bg-warning text-dark'
                                : enq.status === 'responded'
                                ? 'bg-success'
                                : 'bg-secondary'
                            }`}
                          >
                            {enq.status}
                          </span>
                        </div>
                        <p className="small text-muted mb-2">{enq.message}</p>
                        {enq.seller_reply && (
                          <div className="small p-2 rounded-2 bg-white border mb-2">
                            <strong className="text-emerald">Your reply:</strong> {enq.seller_reply}
                          </div>
                        )}
                        <button
                          type="button"
                          className="btn btn-outline-emerald btn-sm py-1 px-2"
                          style={{ fontSize: '0.78rem' }}
                          onClick={() => {
                            setReplyTarget(enq)
                            setReplyText(enq.seller_reply || '')
                            setReplyStatus(enq.status === 'closed' ? 'closed' : 'responded')
                          }}
                        >
                          <Send size={12} className="me-1" />
                          {enq.seller_reply ? 'Update Reply' : 'Reply'}
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted small mb-0">No enquiries received yet.</p>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* CUSTOMER VIEW */}
      {role === 'customer' && (
        <>
          <div className="row g-3 mb-4">
            {[
              { label: 'Sent Enquiries', value: m.sent_enquiries, icon: MessageSquare, cls: '' },
              { label: 'Awaiting Reply', value: m.new_enquiries, icon: Info, cls: 'gold' },
              { label: 'Seller Responses', value: m.responded_enquiries, icon: Send, cls: '' },
              { label: 'Available Products', value: m.available_products, icon: Package, cls: 'gold' },
            ].map((c) => {
              const Icon = c.icon
              return (
                <div className="col-6 col-lg-3" key={c.label}>
                  <div className="hb-card p-4 h-100">
                    <div className={`hb-icon-box ${c.cls} mb-2`}><Icon size={18} /></div>
                    <div className="fs-2 fw-bold text-emerald lh-1 mb-1">{c.value ?? 0}</div>
                    <div className="small fw-semibold">{c.label}</div>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="row g-4">
            <div className="col-lg-6">
              <div className="hb-card p-4 h-100">
                <h5 className="fw-bold mb-3">My Product Enquiries</h5>
                {data.recent_enquiries?.length ? (
                  <div className="d-flex flex-column gap-2">
                    {data.recent_enquiries.map((enq) => (
                      <div key={enq.id} className="p-3 rounded-3 border bg-cream">
                        <div className="d-flex justify-content-between mb-1">
                          <Link to={`/marketplace/${enq.product}`} className="fw-semibold small text-emerald">
                            {enq.product_name}
                          </Link>
                          <span className="badge rounded-pill bg-secondary text-uppercase" style={{ fontSize: '0.68rem' }}>
                            {enq.status}
                          </span>
                        </div>
                        <p className="small text-muted mb-1">{enq.message}</p>
                        {enq.seller_reply && (
                          <div className="small p-2 bg-white rounded-2 border mt-2">
                            <strong className="text-emerald">{enq.seller_business}:</strong> {enq.seller_reply}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-muted small">You haven&apos;t sent any enquiries yet.</p>
                    <Link to="/marketplace" className="btn btn-emerald btn-sm">Explore Marketplace</Link>
                  </div>
                )}
              </div>
            </div>
            <div className="col-lg-6">
              <div className="hb-card p-4 h-100">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5 className="fw-bold mb-0">Featured Creations</h5>
                  <Link to="/marketplace" className="small fw-semibold">Browse all →</Link>
                </div>
                <div className="row g-3">
                  {(data.featured_products || []).slice(0, 4).map((p) => (
                    <div className="col-sm-6" key={p.id}>
                      <Link to={`/marketplace/${p.id}`} className="text-decoration-none text-dark">
                        <div className="border rounded-3 overflow-hidden h-100">
                          <img
                            src={resolveMediaUrl(p.image)}
                            alt={p.name}
                            className="w-100 object-fit-cover bg-emerald-soft"
                            style={{ height: 110 }}
                          />
                          <div className="p-2">
                            <div className="fw-semibold small text-truncate">{p.name}</div>
                            <div className="text-emerald fw-bold small">₹{p.price}</div>
                          </div>
                        </div>
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ADMIN VIEW */}
      {role === 'admin' && (
        <>
          <div className="row g-3 mb-4">
            {[
              { label: 'Total Users', value: m.total_users },
              { label: 'Entrepreneurs', value: m.entrepreneurs_count },
              { label: 'Customers', value: m.customers_count },
              { label: 'Products Listed', value: m.total_products },
              { label: 'Enquiries', value: m.total_enquiries },
              { label: 'Resources', value: m.total_resources },
              { label: 'Green Materials', value: m.total_materials },
              { label: 'Connections', value: m.total_connections },
            ].map((stat) => (
              <div className="col-6 col-md-3" key={stat.label}>
                <div className="hb-card p-3">
                  <div className="fs-2 fw-bold text-emerald">{stat.value ?? 0}</div>
                  <div className="small text-muted">{stat.label}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="hb-soft-panel p-4 small">
            Platform administrator tools are also available at <code>/admin/</code> on the Django backend for managing users, categories, and business resources.
          </div>
        </>
      )}

      {/* Reply Modal */}
      {replyTarget && (
        <div className="hb-modal-backdrop" onClick={() => setReplyTarget(null)}>
          <div className="hb-modal-dialog p-4" onClick={(e) => e.stopPropagation()}>
            <h5 className="fw-bold mb-1">Reply to {replyTarget.name}</h5>
            <p className="text-muted small mb-3">
              Regarding <strong>{replyTarget.product_name}</strong> (Qty: {replyTarget.quantity})
            </p>
            <div className="p-3 rounded-3 bg-cream small mb-3">{replyTarget.message}</div>
            <form onSubmit={submitReply}>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Status</label>
                <select className="form-select" value={replyStatus} onChange={(e) => setReplyStatus(e.target.value)}>
                  <option value="responded">Responded</option>
                  <option value="closed">Closed / Completed</option>
                  <option value="new">Keep as New</option>
                </select>
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Your Reply</label>
                <textarea
                  className="form-control"
                  rows={4}
                  required
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Share availability, shipping timeline, pricing, or next steps..."
                />
              </div>
              <div className="d-flex justify-content-end gap-2">
                <button type="button" className="btn btn-light" onClick={() => setReplyTarget(null)}>Cancel</button>
                <button type="submit" disabled={savingReply} className="btn btn-emerald">
                  {savingReply ? 'Sending...' : 'Save Reply'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
