import { useEffect, useState } from 'react'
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
import { Calculator, IndianRupee, Percent, TrendingDown, TrendingUp } from 'lucide-react'
import api, { extractErrorMessage } from '../services/api'

const COST_COLORS = ['#145C46', '#C89D3C', '#5C6F67']

export default function ProfitCalculatorPage() {
  const [inputs, setInputs] = useState({
    production_cost: 180,
    packaging_cost: 35,
    delivery_cost: 55,
    selling_price: 499,
    quantity_sold: 25,
  })
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const calculate = async (payload) => {
    setError('')
    setLoading(true)
    try {
      const res = await api.post('/marketing/calculate-profit/', payload)
      setData(res.data)
    } catch (err) {
      setError(extractErrorMessage(err, 'Please enter valid non-negative numbers.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const t = setTimeout(() => calculate(inputs), 260)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inputs])

  const update = (k, v) => setInputs((p) => ({ ...p, [k]: v }))
  const r = data?.results

  const healthMeta = {
    loss: { bg: '#FCE8E6', color: '#B3261E', label: 'Operating at a Loss' },
    thin: { bg: '#FBF4E2', color: '#8A6512', label: 'Thin Margin' },
    healthy: { bg: '#E8F2EE', color: '#145C46', label: 'Healthy Margin' },
    strong: { bg: '#DDF3E8', color: '#0E5A36', label: 'Strong Margin' },
  }[r?.health || 'healthy']

  return (
    <div className="container py-4 py-lg-5">
      <div className="hb-page-header mb-4">
        <span className="hb-badge-gold mb-2">
          <Calculator size={13} /> Financial Planning Tool
        </span>
        <h2 className="fw-bold mb-1">Profit Calculator</h2>
        <p className="mb-0 small" style={{ color: 'rgba(248,245,236,0.86)' }}>
          Enter your unit costs and selling price to see total expenses, revenue, net profit, and margin health.
        </p>
      </div>

      <div className="row g-4">
        {/* Inputs */}
        <div className="col-lg-4">
          <div className="hb-card p-4 h-100">
            <h5 className="fw-bold mb-3">Enter Unit Economics</h5>
            <div className="d-flex flex-column gap-3">
              {[
                { key: 'production_cost', label: 'Production Cost per Unit (₹)', hint: 'Raw materials, labour, utilities' },
                { key: 'packaging_cost', label: 'Packaging Cost per Unit (₹)', hint: 'Box, label, ribbon, bubble wrap' },
                { key: 'delivery_cost', label: 'Delivery Cost per Unit (₹)', hint: 'Courier / local shipping average' },
                { key: 'selling_price', label: 'Selling Price per Unit (₹)', hint: 'Price charged to the customer' },
                { key: 'quantity_sold', label: 'Quantity Sold (units)', hint: 'Number of orders or batch size' },
              ].map((field) => (
                <div key={field.key}>
                  <label className="form-label small fw-semibold mb-1">{field.label}</label>
                  <input
                    type="number"
                    min={field.key === 'quantity_sold' ? 1 : 0}
                    step={field.key === 'quantity_sold' ? 1 : 0.5}
                    className="form-control"
                    value={inputs[field.key]}
                    onChange={(e) => update(field.key, e.target.value)}
                  />
                  <div className="text-muted" style={{ fontSize: '0.72rem' }}>{field.hint}</div>
                </div>
              ))}
            </div>

            {error && <div className="alert alert-danger py-2 small mt-3 mb-0 rounded-3">{error}</div>}

            <button
              type="button"
              onClick={() => calculate(inputs)}
              disabled={loading}
              className="btn btn-emerald w-100 mt-4"
            >
              {loading ? 'Calculating...' : 'Recalculate'}
            </button>
          </div>
        </div>

        {/* Results & Charts */}
        <div className="col-lg-8">
          <div className="row g-3 mb-4">
            {[
              { label: 'Total Expenses', value: `₹${(r?.total_expenses ?? 0).toLocaleString('en-IN')}`, sub: `₹${r?.unit_cost ?? 0} per unit`, icon: TrendingDown, color: '#5C6F67' },
              { label: 'Total Revenue', value: `₹${(r?.total_revenue ?? 0).toLocaleString('en-IN')}`, sub: `${inputs.quantity_sold} units × ₹${inputs.selling_price}`, icon: IndianRupee, color: '#145C46' },
              { label: 'Net Profit', value: `₹${(r?.net_profit ?? 0).toLocaleString('en-IN')}`, sub: `₹${r?.profit_per_unit ?? 0} profit/unit`, icon: TrendingUp, color: (r?.net_profit ?? 0) >= 0 ? '#145C46' : '#B3261E' },
              { label: 'Profit Margin', value: `${(r?.profit_margin ?? 0).toFixed(1)}%`, sub: `Break-even: ₹${r?.break_even_price ?? 0}`, icon: Percent, color: '#A57E26' },
            ].map((card) => {
              const Icon = card.icon
              return (
                <div className="col-sm-6" key={card.label}>
                  <div className="hb-card p-3 p-md-4 h-100">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="small fw-semibold text-muted">{card.label}</span>
                      <Icon size={18} style={{ color: card.color }} />
                    </div>
                    <div className="fs-3 fw-bold lh-1 mb-1" style={{ color: card.color }}>{card.value}</div>
                    <div className="text-muted" style={{ fontSize: '0.76rem' }}>{card.sub}</div>
                  </div>
                </div>
              )
            })}
          </div>

          {r && (
            <div className="p-3 rounded-4 mb-4 d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2" style={{ background: healthMeta.bg, border: `1px solid ${healthMeta.color}33` }}>
              <div>
                <span className="badge rounded-pill mb-1" style={{ background: healthMeta.color, color: '#fff' }}>
                  {healthMeta.label}
                </span>
                <div className="small fw-medium" style={{ color: '#1B2A24' }}>{r.advice}</div>
              </div>
            </div>
          )}

          <div className="row g-4">
            <div className="col-md-6">
              <div className="hb-card p-4 h-100">
                <h6 className="fw-bold mb-1">Revenue vs Expenses vs Profit</h6>
                <p className="text-muted small mb-3">Batch total in ₹</p>
                <div style={{ width: '100%', height: 250 }}>
                  <ResponsiveContainer>
                    <BarChart data={data?.summary_chart || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(20,92,70,0.08)" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip formatter={(v) => `₹${Number(v).toLocaleString('en-IN')}`} />
                      <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
                        {(data?.summary_chart || []).map((entry, idx) => (
                          <Cell
                            key={entry.name}
                            fill={idx === 0 ? '#5C6F67' : idx === 1 ? '#145C46' : entry.amount >= 0 ? '#C89D3C' : '#B3261E'}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="col-md-6">
              <div className="hb-card p-4 h-100">
                <h6 className="fw-bold mb-1">Cost Structure Breakdown</h6>
                <p className="text-muted small mb-3">Where every rupee of cost goes</p>
                <div style={{ width: '100%', height: 250 }}>
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie
                        data={data?.breakdown_chart || []}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="48%"
                        innerRadius={54}
                        outerRadius={86}
                        paddingAngle={3}
                      >
                        {(data?.breakdown_chart || []).map((entry, idx) => (
                          <Cell key={entry.name} fill={COST_COLORS[idx % COST_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v) => `₹${Number(v).toLocaleString('en-IN')}`} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
