import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import CoupleFolder from '../components/CoupleFolder'
import './PageHero.css'
import './CoupleShoot.css'

const locations = [
  { name: 'Beach Sunset', icon: '🌅', desc: 'Golden hour magic by the sea' },
  { name: 'Forest & Nature', icon: '🌿', desc: 'Lush greens and natural light' },
  { name: 'Urban & City', icon: '🏙️', desc: 'Modern backdrops and architecture' },
  { name: 'Studio', icon: '📸', desc: 'Controlled lighting, timeless results' },
  { name: 'Heritage Sites', icon: '🏛️', desc: 'Royal backdrops with cultural charm' },
  { name: 'Destination', icon: '✈️', desc: 'Travel together, shoot anywhere' },
]

export default function CoupleShoot() {
  const navigate = useNavigate()
  const [couples, setCouples] = useState([])
  const [loading, setLoading] = useState(true)
  // const [packages, setPackages] = useState([])

  useEffect(() => {
    fetch('/api/couple-shoots/public')
      .then(r => r.json())
      .then(data => { if (data.status === 'success') setCouples(data.data) })
      .catch(console.error)
      .finally(() => setLoading(false))
    // fetch('/api/packages/public?shoot_type=couple%20shoot')
    //   .then(r => r.json())
    //   .then(data => { if (data.status === 'success') setPackages(data.data) })
    //   .catch(console.error)
  }, [])

  return (
    <main>
      <section className="page-hero" style={{ backgroundImage: "url('/CoupleShoot/Header.jpg')" }}>
        <div className="page-hero-overlay" />
        <div className="page-hero-content">
          <p className="label">Pre-Wedding & Couple</p>
          <h1>Couple Shoots</h1>
          <p>Romantic sessions that celebrate your chemistry</p>
        </div>
      </section>

      <section className="page-intro">
        <div className="intro-text">
          <p className="label">The Session</p>
          <h2>Just the Two of You</h2>
          <div className="divider" style={{ margin: '20px 0' }} />
          <p>A couple shoot is your chance to be yourselves — no ceremony pressure, no guest list. Just you, your partner, and a photographer who knows how to capture genuine connection.</p>
          <p>Whether it's a pre-wedding shoot or an anniversary session, we create images that feel as natural as your love.</p>
          <button className="btn-primary" style={{ marginTop: '28px' }} onClick={() => navigate('/contact')}>Book Your Shoot</button>
        </div>
        <div className="intro-image">
          <img src="/CoupleShoot/Intro.jpg" alt="Couple shoot" />
        </div>
      </section>

      {/* Couple Folders */}
      <section className="couple-gallery">
        <div className="section-header">
          <p className="label">Portfolio</p>
          <h2>Couple Gallery</h2>
          <div className="divider" />
        </div>
        <CoupleFolder couples={couples} basePath="/couple-shoots" loading={loading} />
      </section>

      {/* Locations */}
      <section className="locations">
        <div className="section-header">
          <p className="label">Where We Shoot</p>
          <h2>Location Options</h2>
          <div className="divider" />
        </div>
        <div className="locations-grid">
          {locations.map(l => (
            <div key={l.name} className="location-card">
              <span className="loc-icon">{l.icon}</span>
              <h3>{l.name}</h3>
              <p>{l.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      {/* <section className="couple-pricing">
        <div className="section-header">
          <p className="label">Investment</p>
          <h2>Shoot Packages</h2>
          <div className="divider" />
        </div>
        <div className="pricing-cards">
          {packages.map((pkg, i) => (
            <div key={i} className={`package-card ${pkg.popular ? 'popular' : ''}`}>
              {pkg.popular && <span className="popular-badge">Most Popular</span>}
              <h3>{pkg.package_type}</h3>
              <p className="pkg-price">₹{Number(pkg.price).toLocaleString('en-IN')}</p>
              <ul>
                {pkg.package_includes.split(';').map(f => f.trim()).filter(Boolean).map(f => <li key={f}><span>✓</span>{f}</li>)}
              </ul>
              <button className="btn-primary" onClick={() => navigate('/contact')}>Book Now</button>
            </div>
          ))}
        </div>
      </section> */}
    </main>
  )
}
