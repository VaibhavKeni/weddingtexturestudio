import { Link } from 'react-router-dom'
import { FaInstagram, FaFacebook, FaYoutube } from 'react-icons/fa'
import './Footer.css'

const links = [
  { label: 'Home', path: '/' },
  { label: 'Weddings', path: '/weddings' },
  { label: 'Couple Shoots', path: '/couple-shoots' },
  { label: 'Wedding Films', path: '/wedding-films' },
  { label: 'FAQ', path: '/faq' },
  { label: 'About Us', path: '/about' },
  { label: 'Contact Us', path: '/contact' },
]

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-brand">
          <Link to="/" className="footer-logo-wrap">
            <img src="/Logo/06. Texture Studios Logo -White PNG.png" alt="Wedding Texture Studio" className="footer-logo-img" />
            <span className="footer-logo">Wedding<span>Texture</span>Studio</span>
          </Link>
          <p>Capturing love stories across India with artistry and heart.</p>
        </div>
        <div className="footer-links">
          <strong>Quick Links</strong>
          <ul>
            {links.map(l => (
              <li key={l.path}>
                <Link to={l.path}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="footer-social">
          <strong>Follow Us</strong>
          <div className="social-links">
            <a href="https://www.instagram.com/wedding_texture.studios" aria-label="Instagram"><FaInstagram /> Instagram</a>
            <a href="https://www.facebook.com/share/1A8Z5niEpw/" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><FaFacebook /> Facebook</a>
            <a href="#" aria-label="YouTube"><FaYoutube /> YouTube</a>
          </div>
          <div className="footer-contact">
            <p>+91 80825 34254 / +91 87666 11758</p>
            <p>texturestudios123@gmail.com</p>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} Wedding Texture Studio. All rights reserved.</p>
      </div>
    </footer>
  )
}
