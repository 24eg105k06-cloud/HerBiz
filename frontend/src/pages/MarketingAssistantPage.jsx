import { useState } from 'react'
import { Check, Copy, Hash, Lightbulb, Megaphone, MessageSquare, Sparkles } from 'lucide-react'
import api, { extractErrorMessage } from '../services/api'

export default function MarketingAssistantPage() {
  const [form, setForm] = useState({
    product_name: '',
    category: 'Handmade',
    target_audience: '',
    key_features: '',
    price: '',
    tone: 'warm',
  })
  const [result, setResult] = useState(null)
  const [activeTab, setActiveTab] = useState('descriptions')
  const [copiedId, setCopiedId] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleGenerate = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.product_name.trim()) {
      setError('Please enter your product name.')
      return
    }
    setLoading(true)
    try {
      const res = await api.post('/marketing/generate/', form)
      setResult(res.data)
      setActiveTab('descriptions')
    } catch (err) {
      setError(extractErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  const copyText = (text, id) => {
    navigator.clipboard.writeText(text).catch(() => {})
    setCopiedId(id)
    setTimeout(() => setCopiedId(''), 1800)
  }

  return (
    <div className="container py-4 py-lg-5">
      <div className="hb-page-header mb-4">
        <span className="hb-badge-gold mb-2">
          <Megaphone size={13} /> Content & Promotion Studio
        </span>
        <h2 className="fw-bold mb-1">Marketing Assistant</h2>
        <p className="mb-0 small" style={{ color: 'rgba(248,245,236,0.86)' }}>
          Generate marketplace descriptions, Instagram captions, WhatsApp promos, hashtags, and campaign ideas.
          Runs on a reliable Python template engine with optional server-side AI configuration.
        </p>
      </div>

      <div className="row g-4">
        <div className="col-lg-4">
          <form onSubmit={handleGenerate} className="hb-card p-4">
            <h5 className="fw-bold mb-3">Tell Us About Your Product</h5>
            <div className="d-flex flex-column gap-3">
              <div>
                <label className="form-label small fw-semibold mb-1">Product Name *</label>
                <input
                  className="form-control"
                  required
                  value={form.product_name}
                  onChange={(e) => setForm({ ...form, product_name: e.target.value })}
                  placeholder="e.g. Indigo Block-Print Cotton Tote"
                />
              </div>
              <div>
                <label className="form-label small fw-semibold mb-1">Category</label>
                <input
                  className="form-control"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  placeholder="e.g. Fashion, Skincare, Food"
                />
              </div>
              <div>
                <label className="form-label small fw-semibold mb-1">Target Audience</label>
                <input
                  className="form-control"
                  value={form.target_audience}
                  onChange={(e) => setForm({ ...form, target_audience: e.target.value })}
                  placeholder="e.g. eco-conscious college students"
                />
              </div>
              <div>
                <label className="form-label small fw-semibold mb-1">Key Features (comma separated)</label>
                <textarea
                  className="form-control"
                  rows={2}
                  value={form.key_features}
                  onChange={(e) => setForm({ ...form, key_features: e.target.value })}
                  placeholder="handloom cotton, natural dye, zip pocket"
                />
              </div>
              <div className="row g-2">
                <div className="col-6">
                  <label className="form-label small fw-semibold mb-1">Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className="form-control"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="580"
                  />
                </div>
                <div className="col-6">
                  <label className="form-label small fw-semibold mb-1">Brand Tone</label>
                  <select className="form-select" value={form.tone} onChange={(e) => setForm({ ...form, tone: e.target.value })}>
                    <option value="warm">Warm & Crafted</option>
                    <option value="bold">Bold & Energetic</option>
                    <option value="minimalist">Minimalist</option>
                    <option value="festive">Festive</option>
                  </select>
                </div>
              </div>
            </div>

            {error && <div className="alert alert-danger py-2 small mt-3 rounded-3">{error}</div>}

            <button type="submit" disabled={loading} className="btn btn-emerald w-100 mt-4 d-inline-flex align-items-center justify-content-center gap-2">
              <Sparkles size={16} />
              {loading ? 'Generating Kit...' : 'Generate Marketing Kit'}
            </button>
          </form>
        </div>

        <div className="col-lg-8">
          {!result ? (
            <div className="hb-card p-5 text-center h-100 d-flex flex-column justify-content-center align-items-center">
              <div className="hb-icon-box gold mb-3" style={{ width: 64, height: 64 }}>
                <Megaphone size={30} />
              </div>
              <h5 className="fw-bold mb-2">Your Ready-to-Post Copy Appears Here</h5>
              <p className="text-muted small mb-0" style={{ maxWidth: 420 }}>
                Enter a product name and features on the left to instantly generate descriptions,
                Instagram captions, WhatsApp promos, hashtags, and marketing campaign ideas.
              </p>
            </div>
          ) : (
            <div className="hb-card p-4">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <div>
                  <h5 className="fw-bold mb-0">{result.product_name} — Marketing Kit</h5>
                  <span className="text-muted" style={{ fontSize: '0.75rem' }}>{result.mode_label}</span>
                </div>
                <span className="hb-badge-gold text-capitalize">{result.tone} Tone</span>
              </div>

              <div className="d-flex flex-wrap gap-2 pb-3 mb-3 border-bottom">
                {[
                  { id: 'descriptions', label: 'Descriptions', icon: Sparkles },
                  { id: 'instagram', label: 'Instagram Captions', icon: Megaphone },
                  { id: 'promos', label: 'WhatsApp / SMS', icon: MessageSquare },
                  { id: 'hashtags', label: 'Hashtags', icon: Hash },
                  { id: 'ideas', label: 'Campaign Ideas', icon: Lightbulb },
                ].map((t) => {
                  const Icon = t.icon
                  return (
                    <button
                      type="button"
                      key={t.id}
                      className={`hb-pill d-inline-flex align-items-center gap-1 ${activeTab === t.id ? 'active' : ''}`}
                      onClick={() => setActiveTab(t.id)}
                    >
                      <Icon size={14} /> {t.label}
                    </button>
                  )
                })}
              </div>

              {activeTab === 'descriptions' && (
                <div className="d-flex flex-column gap-3">
                  {result.descriptions.map((d, idx) => (
                    <div key={d.label} className="p-3 rounded-4 bg-cream border">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="fw-bold small text-emerald">{d.label}</span>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-emerald py-1 px-2"
                          onClick={() => copyText(d.text, `desc-${idx}`)}
                        >
                          {copiedId === `desc-${idx}` ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy</>}
                        </button>
                      </div>
                      <pre className="small mb-0 text-dark" style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit' }}>{d.text}</pre>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'instagram' && (
                <div className="d-flex flex-column gap-3">
                  {result.instagram_captions.map((c, idx) => (
                    <div key={c.style} className="p-3 rounded-4 bg-cream border">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="fw-bold small text-emerald">{c.style}</span>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-emerald py-1 px-2"
                          onClick={() => copyText(`${c.text}\n\n${result.hashtags.slice(0, 8).join(' ')}`, `ig-${idx}`)}
                        >
                          {copiedId === `ig-${idx}` ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy + Tags</>}
                        </button>
                      </div>
                      <pre className="small mb-0 text-dark" style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit' }}>{c.text}</pre>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'promos' && (
                <div className="d-flex flex-column gap-3">
                  {result.promotional_messages.map((m, idx) => (
                    <div key={m.channel} className="p-3 rounded-4 bg-cream border">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="fw-bold small text-emerald">{m.channel}</span>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-emerald py-1 px-2"
                          onClick={() => copyText(m.text, `pm-${idx}`)}
                        >
                          {copiedId === `pm-${idx}` ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy</>}
                        </button>
                      </div>
                      <p className="small mb-0 text-dark">{m.text}</p>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'hashtags' && (
                <div className="p-3 rounded-4 bg-cream border">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <span className="fw-bold small text-emerald">Suggested Hashtags ({result.hashtags.length})</span>
                    <button
                      type="button"
                      className="btn btn-sm btn-emerald py-1 px-3"
                      onClick={() => copyText(result.hashtags.join(' '), 'all-tags')}
                    >
                      {copiedId === 'all-tags' ? <><Check size={13} /> Copied All</> : <><Copy size={13} /> Copy All</>}
                    </button>
                  </div>
                  <div className="d-flex flex-wrap gap-2">
                    {result.hashtags.map((tag) => (
                      <button
                        type="button"
                        key={tag}
                        className="badge rounded-pill bg-white text-emerald border py-2 px-3 fw-semibold"
                        onClick={() => copyText(tag, tag)}
                        title="Click to copy"
                      >
                        {copiedId === tag ? '✓ Copied' : tag}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'ideas' && (
                <div className="row g-3">
                  {result.campaign_ideas.map((idea, idx) => (
                    <div className="col-md-6" key={idea.title}>
                      <div className="p-3 rounded-4 bg-cream border h-100">
                        <span className="hb-badge-gold mb-2">Idea {idx + 1}</span>
                        <h6 className="fw-bold mb-1">{idea.title}</h6>
                        <p className="small text-muted mb-0">{idea.details}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
