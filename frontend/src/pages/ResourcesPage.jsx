import { useCallback, useEffect, useState } from 'react'
import { BookOpen, ExternalLink, Landmark, Search, ShieldCheck } from 'lucide-react'
import api, { extractErrorMessage } from '../services/api'

const CATEGORIES = [
  ['', 'All Resources'],
  ['government_scheme', 'Government Schemes'],
  ['learning', 'Business Learning'],
  ['training', 'Training Programmes'],
  ['financial_literacy', 'Financial Literacy'],
  ['marketing', 'Marketing Resources'],
  ['guidance', 'Guidance'],
]

const OFFICIAL_PORTALS = [
  {
    name: 'Startup India',
    url: 'https://www.startupindia.gov.in/',
    desc: 'DPIIT recognition, tax benefits, funding & mentorship programs.',
  },
  {
    name: 'Udyam Registration',
    url: 'https://www.udyamregistration.gov.in/',
    desc: 'Free official MSME registration for subsidies & priority credit.',
  },
  {
    name: 'Skill India Digital',
    url: 'https://www.skillindiadigital.gov.in/',
    desc: 'Certified online training in business, crafts & digital marketing.',
  },
  {
    name: 'myScheme Portal',
    url: 'https://www.myscheme.gov.in/',
    desc: 'Discover eligible central & state schemes for women founders.',
  },
]

export default function ResourcesPage() {
  const [resources, setResources] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = {}
      if (search.trim()) params.search = search.trim()
      if (category) params.category = category
      const res = await api.get('/resources/', { params })
      setResources(res.data)
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load resources.'))
    } finally {
      setLoading(false)
    }
  }, [search, category])

  useEffect(() => {
    const t = setTimeout(load, 200)
    return () => clearTimeout(t)
  }, [load])

  return (
    <div className="container py-4 py-lg-5">
      <div className="hb-page-header mb-4">
        <span className="hb-badge-gold mb-2">
          <BookOpen size={13} /> Verified Learning & Schemes
        </span>
        <h2 className="fw-bold mb-1">Resource Hub</h2>
        <p className="mb-0 small" style={{ color: 'rgba(248,245,236,0.86)' }}>
          Curated entrepreneurship guides, training programmes, financial literacy, and official Indian government portals.
        </p>
      </div>

      {/* Featured official portals */}
      <div className="mb-4">
        <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
          <Landmark size={18} className="text-emerald" /> Official Government Portals
        </h5>
        <div className="row g-3">
          {OFFICIAL_PORTALS.map((p) => (
            <div className="col-sm-6 col-lg-3" key={p.url}>
              <a
                href={p.url}
                target="_blank"
                rel="noreferrer"
                className="hb-card hb-card-hover p-3 h-100 d-flex flex-column text-decoration-none"
                style={{ borderTop: '3px solid #C89D3C' }}
              >
                <div className="d-flex justify-content-between align-items-start mb-1">
                  <span className="fw-bold small text-emerald">{p.name}</span>
                  <ExternalLink size={14} className="text-gold flex-shrink-0" />
                </div>
                <p className="text-muted mb-2 flex-grow-1" style={{ fontSize: '0.78rem' }}>{p.desc}</p>
                <span className="d-inline-flex align-items-center gap-1 text-emerald fw-semibold" style={{ fontSize: '0.72rem' }}>
                  <ShieldCheck size={13} /> Visit Official Site
                </span>
              </a>
            </div>
          ))}
        </div>
      </div>

      {/* Search & Filter */}
      <div className="hb-card p-3 mb-4">
        <div className="row g-3 align-items-center">
          <div className="col-lg-5">
            <div className="input-group">
              <span className="input-group-text bg-cream border-end-0">
                <Search size={16} className="text-emerald" />
              </span>
              <input
                className="form-control border-start-0"
                placeholder="Search schemes, training, marketing guides..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="col-lg-7 d-flex flex-wrap gap-2">
            {CATEGORIES.map(([val, label]) => (
              <button
                type="button"
                key={val || 'all'}
                className={`hb-pill ${category === val ? 'active' : ''}`}
                onClick={() => setCategory(val)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger rounded-3">{error}</div>}

      {loading ? (
        <div className="text-center py-5"><div className="hb-spinner mx-auto" /></div>
      ) : resources.length === 0 ? (
        <div className="hb-card p-5 text-center text-muted small">No resources match your search.</div>
      ) : (
        <div className="row g-4">
          {resources.map((res) => (
            <div className="col-md-6 col-lg-4" key={res.id}>
              <div className="hb-card hb-card-hover p-4 h-100 d-flex flex-column">
                <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                  <span className="hb-badge-emerald">{res.category_display}</span>
                  {res.is_featured && <span className="hb-badge-gold">Featured</span>}
                </div>
                <h6 className="fw-bold mb-1">{res.title}</h6>
                {res.organization && (
                  <div className="text-muted small mb-2">{res.organization}</div>
                )}
                <p className="text-muted small flex-grow-1 mb-3">{res.description}</p>
                {res.eligibility && (
                  <div className="p-2 rounded-3 bg-cream small mb-3" style={{ fontSize: '0.76rem' }}>
                    <strong>Eligibility:</strong> {res.eligibility}
                  </div>
                )}
                <a
                  href={res.url}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline-emerald btn-sm d-inline-flex align-items-center justify-content-center gap-1 mt-auto"
                >
                  Open Resource <ExternalLink size={14} />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
