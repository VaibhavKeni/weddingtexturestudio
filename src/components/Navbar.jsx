import { useState, useEffect, useRef } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import './Navbar.css'

const portfolioLinks = [
  
  { label: 'Weddings', path: '/weddings' },
  { label: 'Couple Shoots', path: '/couple-shoots' },
  { label: 'Wedding Films', path: '/wedding-films' },
]

const links = [
  { label: 'Home', path: '/' },
  { label: 'Gallery', path: '/gallery' },
  { label: 'FAQ', path: '/faq' },
  { label: 'About Us', path: '/about' },
  { label: 'Contact Us', path: '/contact' },
]

const portfolioPaths = portfolioLinks.map(l => l.path)

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [dropOpen, setDropOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const dropRef = useRef()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
    setDropOpen(false)
    window.scrollTo(0, 0)
  }, [location.pathname])

  // Close dropdown on outside click
  useEffect(() => {
    const handler = e => { if (dropRef.current && !dropRef.current.contains(e.target)) setDropOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const  portfolioActive = portfolioPaths.includes(location.pathname)

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''} ${menuOpen ? 'menu-open' : ''}`}>
      <div className="logo" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
        <img src="/Logo/06. Texture Studios Logo -White PNG.png" alt="Wedding Texture Studio" className="logo-img" />
        <span className="logo-text">Wedding Texture Studio</span>
      </div>

      <button className={`hamburger ${menuOpen ? 'open' : ''}`} onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
        <span /><span /><span />
      </button>

      <ul className={`nav-links ${menuOpen ? 'open' : ''}`}>
        <li>
          <NavLink to="/" className={({ isActive }) => isActive ? 'active' : ''} end>Home</NavLink>
        </li>
        <li>
          <NavLink to="/gallery" className={({ isActive }) => isActive ? 'active' : ''} end>Gallery</NavLink>
        </li>

        {/* Portfolio Dropdown */}
        <li className="has-dropdown" ref={dropRef}
          onMouseEnter={() => setDropOpen(true)}
          onMouseLeave={() => setDropOpen(false)}
        >
          <button
            className={`dropdown-trigger ${portfolioActive ? 'active' : ''} ${dropOpen ? 'open-drop' : ''}`}
            onClick={() => setDropOpen(o => !o)}
          >
            Portfolio <span className="arrow" />
          </button>
          <ul className={`dropdown ${dropOpen ? 'open' : ''}`}>
            {portfolioLinks.map(l => (
              <li key={l.path}>
                <NavLink to={l.path} className={({ isActive }) => isActive ? 'active' : ''}>
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </li>

        {links.slice(2).map(link => (
          <li key={link.path}>
            <NavLink to={link.path} className={({ isActive }) => isActive ? 'active' : ''}>
              {link.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
