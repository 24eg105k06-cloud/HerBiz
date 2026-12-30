import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  User,
  X,
} from 'lucide-react'
import HerbizLogo from './HerbizLogo'
import { useAuth } from '../hooks/useAuth'

const NAV_LINKS = [
  { to: '/marketplace', label: 'Marketplace' },
  { to: '/business-doctor', label: 'Business Doctor' },
  { to: '/profit-calculator', label: 'Profit Calc' },
  { to: '/marketing', label: 'Marketing' },
  { to: '/resources', label: 'Resources' },
  { to: '/community', label: 'Community' },
  { to: '/green-exchange', label: 'Green Exchange' },
]

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const navigate = useNavigate()

  const handleLogout = async () => {
    setDropdownOpen(false)
    setMenuOpen(false)
    await logout()
    navigate('/')
  }

  const closeAll = () => {
    setMenuOpen(false)
    setDropdownOpen(false)
  }

  return (
    <nav className="navbar navbar-expand-xl hb-navbar sticky-top">
      <div className="container">
        <Link className="navbar-brand me-3" to="/" onClick={closeAll}>
          <HerbizLogo size={36} />
        </Link>

        <button
          className="navbar-toggler border-0 shadow-none p-2"
          type="button"
          aria-label="Toggle navigation"
          onClick={() => setMenuOpen((o) => !o)}
        >
          {menuOpen ? <X size={24} color="#145C46" /> : <Menu size={24} color="#145C46" />}
        </button>

        <div className={`collapse navbar-collapse ${menuOpen ? 'show mt-3 mt-xl-0' : ''}`}>
          <ul className="navbar-nav me-auto mb-2 mb-xl-0 gap-xl-1">
            {NAV_LINKS.map((item) => (
              <li className="nav-item" key={item.to}>
                <NavLink
                  to={item.to}
                  className={({ isActive }) => `nav-link hb-nav-link ${isActive ? 'active' : ''}`}
                  onClick={closeAll}
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="d-flex flex-column flex-xl-row align-items-xl-center gap-2">
            {isAuthenticated ? (
              <>
                <NavLink
                  to="/dashboard"
                  className="btn btn-outline-emerald btn-sm d-inline-flex align-items-center justify-content-center gap-1"
                  onClick={closeAll}
                >
                  <LayoutDashboard size={15} />
                  Dashboard
                </NavLink>

                <div className="position-relative">
                  <button
                    type="button"
                    className="btn btn-emerald btn-sm d-inline-flex align-items-center gap-2 w-100 justify-content-center"
                    onClick={() => setDropdownOpen((d) => !d)}
                  >
                    <span
                      className="rounded-circle bg-white text-emerald fw-bold d-inline-flex align-items-center justify-content-center"
                      style={{ width: 22, height: 22, fontSize: '0.72rem' }}
                    >
                      {(user.first_name || user.username || 'U')[0].toUpperCase()}
                    </span>
                    <span className="text-truncate" style={{ maxWidth: 110 }}>
                      {user.first_name || user.username}
                    </span>
                    <ChevronDown size={14} />
                  </button>

                  {dropdownOpen && (
                    <div
                      className="position-absolute end-0 mt-2 bg-white rounded-4 border p-2"
                      style={{ minWidth: 215, boxShadow: '0 14px 36px rgba(20,92,70,0.16)', zIndex: 1060 }}
                    >
                      <div className="px-3 py-2 border-bottom mb-1">
                        <div className="fw-semibold small text-truncate">{user.full_name}</div>
                        <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                          {user.role?.charAt(0).toUpperCase() + user.role?.slice(1)} Account
                        </div>
                      </div>
                      <Link
                        to="/dashboard"
                        className="dropdown-item rounded-3 py-2 px-3 small d-flex align-items-center gap-2"
                        onClick={closeAll}
                      >
                        <LayoutDashboard size={15} className="text-emerald" />
                        Dashboard
                      </Link>
                      <Link
                        to="/profile"
                        className="dropdown-item rounded-3 py-2 px-3 small d-flex align-items-center gap-2"
                        onClick={closeAll}
                      >
                        <User size={15} className="text-emerald" />
                        My Profile
                      </Link>
                      <button
                        type="button"
                        className="dropdown-item rounded-3 py-2 px-3 small d-flex align-items-center gap-2 text-danger"
                        onClick={handleLogout}
                      >
                        <LogOut size={15} />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="btn btn-outline-emerald btn-sm"
                  onClick={closeAll}
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="btn btn-emerald btn-sm"
                  onClick={closeAll}
                >
                  Join HERBIZ
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
