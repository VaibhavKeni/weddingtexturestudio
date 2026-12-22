import { useState, useEffect } from 'react'
// import { useNavigate } from 'react-router-dom'
import CoupleFolder from '../components/CoupleFolder'
import './PageHero.css'
import './Weddings.css'

export default function Weddings() {
  // const navigate = useNavigate()
  const [couples, setCouples] = useState([])
  const [loadingCouples, setLoadingCouples] = useState(true)
  // const [packages, setPackages] = useState([])

  useEffect(() => {
    fetch('/api/weddings/public')
      .then(r => r.json())
      .then(data => { if (data.status === 'success') setCouples(data.data) })
      .catch(console.error)
      .finally(() => setLoadingCouples(false))
    // fetch('/api/packages/public?shoot_type=weddings')
    //   .then(r => r.json())
    //   .then(data => { if (data.status === 'success') setPackages(data.data) })
    //   .catch(console.error)
  }, [])

  return (
    <main>
      <section className="page-hero" style={{ backgroundImage: "url('/Wedding/Wedding Header.jpg')" }}>
        <div className="page-hero-overlay" />
        <div className="page-hero-content">
          <p className="label">Our Craft</p>
          <h1>Wedding Photography</h1>
          <p>Every glance, every tear, every laugh — preserved forever</p>
        </div>
      </section>

      {/* Intro */}
      <section className="page-intro">
        <div className="intro-text">
          <p className="label">The Experience</p>
          <h2>More Than Just Photos</h2>
          <div className="divider" style={{ margin: '20px 0' }} />
          <p>We believe your wedding photos should feel like reliving the day — not just looking at it. Our documentary-style approach captures the raw, unscripted moments alongside the beautifully composed ones.</p>
          <p>From the quiet morning preparations to the last dance of the night, we're there for every chapter of your story.</p>
        </div>
        <div className="intro-image">
          <img src="/Wedding/intro-image.jpg" alt="Wedding photography" fetchpriority="high" />
        </div>
      </section>

      {/* Couple Folders */}
      <section className="weddings-gallery">
        <div className="section-header">
          <p className="label">Portfolio</p>
          <h2>Wedding Gallery</h2>
          <div className="divider" />
        </div>
        <CoupleFolder couples={couples} basePath="/weddings" loading={loadingCouples} />
      </section>

      {/* Packages */}
      {/* <section className="packages">
        <div className="section-header">
          <p className="label">Pricing</p>
          <h2>Wedding Packages</h2>
          <div className="divider" />
        </div>
        <div className="packages-grid">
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
