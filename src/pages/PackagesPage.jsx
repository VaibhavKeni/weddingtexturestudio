import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './PageHero.css'
import './Weddings.css'
import './PackagesPage.css'

export default function PackagesPage() {
  const navigate = useNavigate()
  const [packages, setPackages] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/packages/public/all')
      .then(r => r.json())
      .then(d => { if (d.status === 'success') setPackages(d.data) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  return (
    <main className="packages-page">
      <section className="page-hero" style={{ backgroundImage: "url('/Wedding/Background.jpeg')" }}>
        <div className="page-hero-overlay" />
        <div className="page-hero-content">
          <p className="label">Pricing</p>
          <h1>Our Packages</h1>
          <p>Transparent pricing for every love story</p>
        </div>
      </section>

      <section className="packages" style={{ minHeight: '60vh' }}>
        <div className="section-header" style={{ position: 'relative', zIndex: 1 }}>
          <p className="label">Investment</p>
          <h2>Packages &amp; Pricing</h2>
          <div className="divider" />
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px', position: 'relative', zIndex: 1, color: '#7a6a52' }}>Loading...</div>
        ) : packages.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px', position: 'relative', zIndex: 1, color: '#7a6a52' }}>No packages available.</div>
        ) : (
          <div className="packages-grid" style={{ position: 'relative', zIndex: 1 }}>
            {packages.map((pkg, i) => (
              <div key={i} className="package-card">
                <h3>{pkg.package_type}</h3>
                <p className="pkg-price">₹{Number(pkg.price).toLocaleString('en-IN')}</p>
                <ul>
                  {pkg.package_includes.split(';').map(f => f.trim()).filter(Boolean).map(f => (
                    <li key={f}><span>✓</span>{f}</li>
                  ))}
                </ul>
                <button className="btn-primary" onClick={() => navigate('/contact')}>Book Now</button>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
