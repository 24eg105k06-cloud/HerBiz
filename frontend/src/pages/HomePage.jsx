import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  Megaphone,
  Recycle,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Store,
  TrendingUp,
  Users,
} from 'lucide-react'
import api from '../services/api'

const FEATURES = [
  {
    icon: Store,
    title: 'Digital Marketplace',
    desc: 'Showcase handmade products with photos, pricing, stock, and direct customer enquiries.',
    to: '/marketplace',
  },
  {
    icon: Stethoscope,
    title: 'Business Doctor',
    desc: 'Diagnose low sales, high costs, or unsold stock with a transparent rule-based action plan.',
    to: '/business-doctor',
  },
  {
    icon: Calculator,
    title: 'Profit Calculator',
    desc: 'Break down production, packaging, and delivery costs to verify healthy profit margins.',
    to: '/profit-calculator',
  },
  {
    icon: Megaphone,
    title: 'Marketing Assistant',
    desc: 'Draft product descriptions, Instagram captions, WhatsApp promos, and hashtags in seconds.',
    to: '/marketing',
  },
  {
    icon: BookOpen,
    title: 'Resource Hub',
    desc: 'Direct links to Startup India, Udyam Registration, Skill India Digital, and myScheme.',
    to: '/resources',
  },
  {
    icon: Recycle,
    title: 'Green Exchange',
    desc: 'Swap or share unused fabrics, packaging boxes, and glass jars with peer entrepreneurs.',
    to: '/green-exchange',
  },
]

const STEPS = [
  {
    num: '01',
    title: 'Create Your Profile',
    desc: 'Register as a Woman Entrepreneur or Customer in under a minute with role-based access.',
  },
  {
    num: '02',
    title: 'Showcase & Discover',
    desc: 'Upload product photos, manage listings, and connect with customers directly via enquiries.',
  },
  {
    num: '03',
    title: 'Optimise Margins & Reach',
    desc: 'Use Profit Calculator, Business Doctor, and Marketing Assistant to make smarter decisions.',
  },
  {
    num: '04',
    title: 'Grow Together Sustainably',
    desc: 'Build collaborations on HER Community and lower costs through Green Exchange.',
  },
]

const SAMPLE_TESTIMONIALS = [
  {
    quote: 'Listing my herbal skincare line on HERBIZ gave me a clean online storefront and helped me reply to gift-hamper enquiries in one place.',
    name: 'Ananya Sharma',
    business: 'Aarohi Botanicals, Jaipur',
  },
  {
    quote: 'The Profit Calculator immediately showed me that courier boxes were eating 18% of my margin. Switching to Green Exchange mailers saved money right away.',
    name: 'Kavya Nair',
    business: 'Hearth & Clay, Kochi',
  },
  {
    quote: 'Through HER Community I connected with a textile studio to bundle cotton pouches with our spice tins for festive orders.',
    name: 'Zoya Khan',
    business: 'Saffron Spoon Kitchen, Lucknow',
  },
]

export default function HomePage() {
  const [stats, setStats] = useState(null)

  useEffect(() => {
    api
      .get('/dashboard/platform-stats/')
      .then((res) => setStats(res.data))
      .catch(() => setStats(null))
  }, [])

  return (
    <div>
      {/* Hero */}
      <section className="hb-hero py-5">
        <div className="container py-4 py-lg-5 position-relative" style={{ zIndex: 2 }}>
          <div className="row align-items-center g-5">
            <div className="col-lg-7">
              <span className="d-inline-flex align-items-center gap-2 rounded-pill px-3 py-2 mb-3 small fw-semibold" style={{ background: 'rgba(200,157,60,0.2)', color: '#F6DC8E', border: '1px solid rgba(200,157,60,0.4)' }}>
                <Sparkles size={15} /> Empowering Women. Growing Businesses.
              </span>
              <h1 className="display-4 fw-bold lh-sm mb-3">
                One Digital Home for Women-Led Businesses to{' '}
                <span style={{ color: '#E8C56B' }}>Launch, Grow & Thrive.</span>
              </h1>
              <p className="lead mb-4" style={{ color: 'rgba(248,245,236,0.88)', maxWidth: 600 }}>
                HERBIZ unites an online marketplace, profit planner, business problem-solver,
                marketing toolkit, government scheme hub, peer community, and circular material
                exchange in one effortless platform.
              </p>
              <div className="d-flex flex-wrap gap-3">
                <Link to="/register" className="btn btn-gold btn-lg d-inline-flex align-items-center gap-2">
                  Join HERBIZ <ArrowRight size={18} />
                </Link>
                <Link
                  to="/marketplace"
                  className="btn btn-lg d-inline-flex align-items-center gap-2"
                  style={{
                    background: 'rgba(255,255,255,0.12)',
                    color: '#fff',
                    border: '1.5px solid rgba(255,255,255,0.4)',
                    borderRadius: 12,
                    fontWeight: 600,
                  }}
                >
                  Explore Marketplace
                </Link>
              </div>
              <div className="d-flex flex-wrap gap-4 mt-4 pt-2 small" style={{ color: 'rgba(248,245,236,0.82)' }}>
                <span className="d-inline-flex align-items-center gap-1">
                  <CheckCircle2 size={16} color="#E8C56B" /> Direct Seller Enquiries
                </span>
                <span className="d-inline-flex align-items-center gap-1">
                  <CheckCircle2 size={16} color="#E8C56B" /> Free Growth Tools
                </span>
                <span className="d-inline-flex align-items-center gap-1">
                  <CheckCircle2 size={16} color="#E8C56B" /> Official Govt Portals
                </span>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="bg-white text-dark rounded-4 p-4" style={{ boxShadow: '0 22px 52px rgba(0,0,0,0.22)' }}>
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <span className="hb-badge-emerald">
                    <TrendingUp size={14} /> Live Platform Snapshot
                  </span>
                  <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                    {stats ? 'Database Connected' : 'Connect Backend'}
                  </span>
                </div>
                <div className="row g-3">
                  {[
                    { label: 'Women Entrepreneurs', value: stats?.entrepreneurs_count ?? '—', icon: Users, cls: '' },
                    { label: 'Listed Products', value: stats?.products_count ?? '—', icon: Store, cls: 'gold' },
                    { label: 'Business Resources', value: stats?.resources_count ?? '—', icon: BookOpen, cls: 'gold' },
                    { label: 'Reusable Materials', value: stats?.materials_count ?? '—', icon: Recycle, cls: '' },
                  ].map((item) => {
                    const Icon = item.icon
                    return (
                      <div className="col-6" key={item.label}>
                        <div className="p-3 rounded-4 h-100" style={{ background: '#F8F5EC', border: '1px solid rgba(20,92,70,0.08)' }}>
                          <div className={`hb-icon-box ${item.cls} mb-2`} style={{ width: 38, height: 38 }}>
                            <Icon size={18} />
                          </div>
                          <div className="fs-3 fw-bold text-emerald lh-1 mb-1">{item.value}</div>
                          <div className="text-muted" style={{ fontSize: '0.78rem' }}>{item.label}</div>
                        </div>
                      </div>
                    )
                  })}
                </div>
                <div className="mt-3 p-3 rounded-3 d-flex align-items-center justify-content-between" style={{ background: '#E8F2EE' }}>
                  <span className="small fw-semibold text-emerald d-flex align-items-center gap-2">
                    <ShieldCheck size={16} /> Secure JWT & Role-Based Platform
                  </span>
                  <Link to="/community" className="small fw-bold text-emerald">
                    Meet Founders →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-5">
        <div className="container py-3">
          <div className="text-center mx-auto mb-5" style={{ maxWidth: 660 }}>
            <span className="hb-badge-gold mb-2">Complete Ecosystem</span>
            <h2 className="fw-bold mb-2">Everything a Woman Entrepreneur Needs</h2>
            <p className="text-muted mb-0">
              Instead of juggling scattered spreadsheets, chats, and directories, manage your storefront,
              margins, marketing, learning, and peer support in one unified platform.
            </p>
          </div>
          <div className="row g-4">
            {FEATURES.map((f) => {
              const Icon = f.icon
              return (
                <div className="col-md-6 col-lg-4" key={f.title}>
                  <Link to={f.to} className="text-decoration-none">
                    <div className="hb-card hb-card-hover p-4 h-100 d-flex flex-column">
                      <div className="hb-icon-box mb-3">
                        <Icon size={22} />
                      </div>
                      <h5 className="fw-semibold mb-2">{f.title}</h5>
                      <p className="text-muted small mb-3 flex-grow-1">{f.desc}</p>
                      <span className="small fw-semibold text-emerald d-inline-flex align-items-center gap-1">
                        Open module <ArrowRight size={14} />
                      </span>
                    </div>
                  </Link>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-5" style={{ background: '#fff', borderTop: '1px solid rgba(20,92,70,0.08)', borderBottom: '1px solid rgba(20,92,70,0.08)' }}>
        <div className="container py-3">
          <div className="text-center mx-auto mb-5" style={{ maxWidth: 620 }}>
            <span className="hb-badge-emerald mb-2">Simple Journey</span>
            <h2 className="fw-bold mb-2">How HERBIZ Works</h2>
            <p className="text-muted mb-0">Four practical steps from setting up your business profile to scaling sustainably.</p>
          </div>
          <div className="row g-4">
            {STEPS.map((s) => (
              <div className="col-md-6 col-lg-3" key={s.num}>
                <div className="p-4 rounded-4 h-100" style={{ background: '#F8F5EC', border: '1px solid rgba(20,92,70,0.09)' }}>
                  <div className="font-heading fw-bold fs-4 text-gold mb-2">{s.num}</div>
                  <h5 className="fw-semibold mb-2">{s.title}</h5>
                  <p className="text-muted small mb-0">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-5">
        <div className="container py-3">
          <div className="row g-4 align-items-center">
            <div className="col-lg-5">
              <span className="hb-badge-gold mb-2">Why HERBIZ</span>
              <h2 className="fw-bold mb-3">Designed for Real Small-Business Challenges</h2>
              <p className="text-muted">
                Whether you run a home bakery, handloom studio, organic skincare brand, or craft workshop,
                HERBIZ bridges the gap between talent and digital growth.
              </p>
              <Link to="/register" className="btn btn-emerald mt-2 d-inline-flex align-items-center gap-2">
                Start Your Storefront <ArrowRight size={16} />
              </Link>
            </div>
            <div className="col-lg-7">
              <div className="row g-3">
                {[
                  { title: 'Zero Commission Storefront', text: 'Receive customer enquiries directly without losing margins to marketplace cuts.' },
                  { title: 'Honest, Transparent Tools', text: 'Clear rule-based advice and exact database metrics — never fabricated numbers.' },
                  { title: 'Circular Cost Savings', text: 'Turn leftover fabrics, boxes, and jars into shared resources on Green Exchange.' },
                  { title: 'Verified Official Support', text: 'Instant access to trusted Indian government schemes and free skill training portals.' },
                ].map((b) => (
                  <div className="col-sm-6" key={b.title}>
                    <div className="hb-card p-4 h-100">
                      <div className="d-flex align-items-center gap-2 mb-2">
                        <CheckCircle2 size={18} className="text-emerald flex-shrink-0" />
                        <h6 className="fw-semibold mb-0">{b.title}</h6>
                      </div>
                      <p className="text-muted small mb-0">{b.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sample Testimonials */}
      <section className="py-5" style={{ background: '#EFE9D8' }}>
        <div className="container py-3">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4 gap-2">
            <div>
              <span className="hb-badge-gold mb-2">Sample Stories</span>
              <h2 className="fw-bold mb-1">Voices from Our Entrepreneur Community</h2>
              <p className="text-muted small mb-0">
                Sample testimonials created for hackathon demonstration purposes.
              </p>
            </div>
            <Link to="/community" className="btn btn-outline-emerald btn-sm">
              Explore HER Community
            </Link>
          </div>
          <div className="row g-4">
            {SAMPLE_TESTIMONIALS.map((t) => (
              <div className="col-md-4" key={t.name}>
                <div className="hb-card p-4 h-100 d-flex flex-column">
                  <div className="text-gold fs-3 lh-1 mb-2">“</div>
                  <p className="text-dark small flex-grow-1 mb-3">{t.quote}</p>
                  <div className="pt-3 border-top">
                    <div className="fw-semibold small">{t.name}</div>
                    <div className="text-muted" style={{ fontSize: '0.78rem' }}>{t.business}</div>
                    <span className="badge rounded-pill mt-2" style={{ background: '#FBF4E2', color: '#8A6512', fontSize: '0.68rem' }}>
                      Sample Content
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-5">
        <div className="container">
          <div className="hb-page-header p-4 p-lg-5 text-center">
            <h2 className="fw-bold mb-2">Ready to Grow Your Business with HERBIZ?</h2>
            <p className="mx-auto mb-4" style={{ maxWidth: 560, color: 'rgba(248,245,236,0.88)' }}>
              Create your free account to list products, connect with fellow founders,
              and unlock smart business growth tools.
            </p>
            <div className="d-flex flex-wrap justify-content-center gap-3">
              <Link to="/register" className="btn btn-gold btn-lg">Join HERBIZ Free</Link>
              <Link to="/marketplace" className="btn btn-light btn-lg text-emerald fw-semibold" style={{ borderRadius: 12 }}>
                Browse Marketplace
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
