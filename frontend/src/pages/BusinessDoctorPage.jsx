import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Lightbulb,
  Megaphone,
  PackageX,
  Stethoscope,
  TrendingDown,
  Users,
  Wallet,
} from 'lucide-react'
import api, { extractErrorMessage } from '../services/api'

const CHALLENGE_ICONS = {
  low_sales: TrendingDown,
  poor_marketing: Megaphone,
  high_production_costs: Wallet,
  unsold_stock: PackageX,
  low_customer_engagement: Users,
}

export default function BusinessDoctorPage() {
  const [challenges, setChallenges] = useState([])
  const [selected, setSelected] = useState('low_sales')
  const [stage, setStage] = useState('starting')
  const [budget, setBudget] = useState('low')
  const [category, setCategory] = useState('')
  const [notes, setNotes] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/business-doctor/challenges/')
      .then((res) => setChallenges(res.data.challenges || []))
      .catch(() => {})
  }, [])

  const runDiagnosis = async (e) => {
    e?.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await api.post('/business-doctor/diagnose/', {
        challenge: selected,
        business_stage: stage,
        monthly_budget: budget,
        category,
        notes,
      })
      setResult(res.data)
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to generate recommendations.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container py-4 py-lg-5">
      <div className="hb-page-header mb-4">
        <span className="hb-badge-gold mb-2">
          <Stethoscope size={13} /> Python Rule-Based Engine
        </span>
        <h2 className="fw-bold mb-1">Business Doctor</h2>
        <p className="mb-0 small" style={{ color: 'rgba(248,245,236,0.86)' }}>
          Select a business challenge to get a practical, transparent, step-by-step action plan.
          Uses a deterministic Python rule-based engine — not disguised AI.
        </p>
      </div>

      <div className="row g-4">
        {/* Left: Input Form */}
        <div className="col-lg-5">
          <form onSubmit={runDiagnosis} className="hb-card p-4">
            <h5 className="fw-bold mb-3">1. Select Your Challenge</h5>
            <div className="d-flex flex-column gap-2 mb-4">
              {challenges.map((ch) => {
                const Icon = CHALLENGE_ICONS[ch.id] || Stethoscope
                const active = selected === ch.id
                return (
                  <button
                    type="button"
                    key={ch.id}
                    onClick={() => setSelected(ch.id)}
                    className="btn text-start p-3 rounded-4 border d-flex align-items-start gap-3"
                    style={{
                      background: active ? '#E8F2EE' : '#fff',
                      borderColor: active ? '#145C46' : 'rgba(20,92,70,0.14)',
                      borderWidth: active ? 2 : 1,
                    }}
                  >
                    <div className={`hb-icon-box ${active ? 'solid' : ''}`} style={{ width: 38, height: 38 }}>
                      <Icon size={18} />
                    </div>
                    <div>
                      <div className="fw-bold small text-dark">{ch.title}</div>
                      <div className="text-muted" style={{ fontSize: '0.76rem' }}>{ch.summary}</div>
                    </div>
                  </button>
                )
              })}
            </div>

            <h5 className="fw-bold mb-3">2. Optional Context</h5>
            <div className="row g-3 mb-3">
              <div className="col-sm-6">
                <label className="form-label small fw-semibold">Business Stage</label>
                <select className="form-select" value={stage} onChange={(e) => setStage(e.target.value)}>
                  <option value="starting">Starting (0–1 yr)</option>
                  <option value="growing">Growing (1–3 yrs)</option>
                  <option value="established">Established (3+ yrs)</option>
                </select>
              </div>
              <div className="col-sm-6">
                <label className="form-label small fw-semibold">Monthly Marketing Budget</label>
                <select className="form-select" value={budget} onChange={(e) => setBudget(e.target.value)}>
                  <option value="zero">Zero Budget (Organic)</option>
                  <option value="low">Low (₹500 – ₹2,000)</option>
                  <option value="medium">Moderate (₹2,000+)</option>
                </select>
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold">Product Category (optional)</label>
                <input
                  className="form-control"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="e.g. Handmade Jewellery, Home Bakery"
                />
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold">Specific Observation (optional)</label>
                <textarea
                  className="form-control"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Getting views on Instagram but very few orders"
                />
              </div>
            </div>

            {error && (
              <div className="alert alert-danger py-2 small rounded-3 d-flex align-items-center gap-2">
                <AlertCircle size={15} /> {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn btn-emerald w-100 d-inline-flex align-items-center justify-content-center gap-2">
              <Stethoscope size={16} />
              {loading ? 'Analysing...' : 'Get Action Plan'}
            </button>
          </form>
        </div>

        {/* Right: Diagnosis Result */}
        <div className="col-lg-7">
          {!result ? (
            <div className="hb-card p-5 text-center h-100 d-flex flex-column justify-content-center align-items-center">
              <div className="hb-icon-box mb-3" style={{ width: 64, height: 64 }}>
                <Stethoscope size={30} />
              </div>
              <h5 className="fw-bold mb-2">Ready to Diagnose Your Business Challenge</h5>
              <p className="text-muted small mx-auto mb-0" style={{ maxWidth: 420 }}>
                Choose the challenge that best describes what you are experiencing, add optional context,
                and click <strong>Get Action Plan</strong> to generate a structured checklist.
              </p>
            </div>
          ) : (
            <div className="d-flex flex-column gap-4">
              <div className="hb-card p-4">
                <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                  <div>
                    <span className="hb-badge-emerald mb-2">{result.engine_label}</span>
                    <h4 className="fw-bold mb-1">{result.title} — Action Plan</h4>
                    <p className="text-muted small mb-0">{result.summary}</p>
                  </div>
                </div>

                {result.custom_tips?.length > 0 && (
                  <div className="hb-gold-panel p-3 mt-3">
                    <div className="fw-bold small mb-2 d-flex align-items-center gap-1" style={{ color: '#8A6512' }}>
                      <Lightbulb size={15} /> Tailored Context Notes
                    </div>
                    <ul className="small mb-0 ps-3 d-flex flex-column gap-1">
                      {result.custom_tips.map((tip, i) => <li key={i}>{tip}</li>)}
                    </ul>
                  </div>
                )}
              </div>

              <div className="hb-card p-4">
                <h6 className="fw-bold mb-3 d-flex align-items-center gap-2">
                  <ClipboardList size={18} className="text-emerald" /> Recommended 4-Step Plan
                </h6>
                <div className="d-flex flex-column gap-3">
                  {result.action_plan.map((item) => (
                    <div key={item.step} className="d-flex gap-3 p-3 rounded-4 bg-cream border">
                      <span className="hb-step-circle">{item.step}</span>
                      <div>
                        <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                          <span className="fw-bold small">{item.title}</span>
                          <span className="badge rounded-pill bg-white text-emerald border" style={{ fontSize: '0.7rem' }}>
                            {item.timeframe}
                          </span>
                        </div>
                        <p className="small text-muted mb-0">{item.details}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="row g-4">
                <div className="col-md-6">
                  <div className="hb-card p-4 h-100">
                    <h6 className="fw-bold mb-3">Likely Root Causes</h6>
                    <ul className="small text-muted ps-3 d-flex flex-column gap-2 mb-0">
                      {result.root_causes.map((rc, i) => <li key={i}>{rc}</li>)}
                    </ul>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="hb-card p-4 h-100">
                    <h6 className="fw-bold mb-3">KPIs to Track</h6>
                    <ul className="list-unstyled small d-flex flex-column gap-2 mb-0">
                      {result.kpis.map((kpi, i) => (
                        <li key={i} className="d-flex align-items-start gap-2">
                          <CheckCircle2 size={15} className="text-emerald flex-shrink-0 mt-1" />
                          <span>{kpi}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="hb-soft-panel p-4">
                <h6 className="fw-bold mb-2">Jump to Helpful HERBIZ Tools</h6>
                <div className="d-flex flex-wrap gap-2">
                  {result.recommended_tools.map((t) => (
                    <Link key={t.route} to={t.route} className="btn btn-emerald btn-sm d-inline-flex align-items-center gap-1">
                      {t.label} <ArrowRight size={14} />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
