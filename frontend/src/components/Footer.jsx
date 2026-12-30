import { Link } from 'react-router-dom'
import { ExternalLink, Heart } from 'lucide-react'
import HerbizLogo from './HerbizLogo'

export default function Footer() {
  return (
    <footer className="hb-footer pt-5 pb-4 mt-5">
      <div className="container">
        <div className="row g-4 pb-4 border-bottom border-light border-opacity-10">
          <div className="col-lg-4">
            <HerbizLogo light size={38} />
            <p className="mt-3 small mb-2" style={{ color: 'rgba(248,245,236,0.8)', maxWidth: 320 }}>
              Empowering Women. Growing Businesses. A unified digital marketplace, growth toolkit,
              and circular material exchange built for women entrepreneurs.
            </p>
            <div className="d-inline-flex align-items-center gap-1 small" style={{ color: '#E7C56D' }}>
              <Heart size={14} fill="#E7C56D" /> Built for women-led small businesses
            </div>
          </div>

          <div className="col-6 col-lg-2">
            <h6 className="text-white fw-semibold mb-3">Platform</h6>
            <ul className="list-unstyled small d-flex flex-column gap-2 mb-0">
              <li><Link to="/marketplace">Digital Marketplace</Link></li>
              <li><Link to="/community">HER Community</Link></li>
              <li><Link to="/green-exchange">Green Exchange</Link></li>
              <li><Link to="/dashboard">Dashboard</Link></li>
            </ul>
          </div>

          <div className="col-6 col-lg-3">
            <h6 className="text-white fw-semibold mb-3">Growth Tools</h6>
            <ul className="list-unstyled small d-flex flex-column gap-2 mb-0">
              <li><Link to="/business-doctor">Business Doctor</Link></li>
              <li><Link to="/profit-calculator">Profit Calculator</Link></li>
              <li><Link to="/marketing">Marketing Assistant</Link></li>
              <li><Link to="/resources">Resource Hub</Link></li>
            </ul>
          </div>

          <div className="col-lg-3">
            <h6 className="text-white fw-semibold mb-3">Official Portals</h6>
            <ul className="list-unstyled small d-flex flex-column gap-2 mb-0">
              <li>
                <a href="https://www.startupindia.gov.in/" target="_blank" rel="noreferrer" className="d-inline-flex align-items-center gap-1">
                  Startup India <ExternalLink size={12} />
                </a>
              </li>
              <li>
                <a href="https://www.udyamregistration.gov.in/" target="_blank" rel="noreferrer" className="d-inline-flex align-items-center gap-1">
                  Udyam Registration <ExternalLink size={12} />
                </a>
              </li>
              <li>
                <a href="https://www.skillindiadigital.gov.in/" target="_blank" rel="noreferrer" className="d-inline-flex align-items-center gap-1">
                  Skill India Digital <ExternalLink size={12} />
                </a>
              </li>
              <li>
                <a href="https://www.myscheme.gov.in/" target="_blank" rel="noreferrer" className="d-inline-flex align-items-center gap-1">
                  myScheme Portal <ExternalLink size={12} />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-2 pt-3 small" style={{ color: 'rgba(248,245,236,0.65)' }}>
          <span>© {new Date().getFullYear()} HERBIZ — Digital Growth Platform for Women Entrepreneurs.</span>
          <span>Sample accounts & testimonials are clearly labelled for hackathon demonstration.</span>
        </div>
      </div>
    </footer>
  )
}
