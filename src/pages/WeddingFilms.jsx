import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import CoupleFolder from '../components/CoupleFolder'
import './PageHero.css'
import './WeddingFilms.css'

// const films = [
//   {
//     title: 'Priya & Arjun',
//     location: 'Udaipur, Rajasthan',
//     thumb: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&q=80',
//     duration: '4:32',
//   },
//   {
//     title: 'Sneha & Rahul',
//     location: 'Goa',
//     thumb: 'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=600&q=80',
//     duration: '5:10',
//   },
//   {
//     title: 'Meera & Karan',
//     location: 'Mumbai',
//     thumb: 'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=600&q=80',
//     duration: '3:58',
//   },
//   {
//     title: 'Ananya & Dev',
//     location: 'Jaipur, Rajasthan',
//     thumb: 'https://images.unsplash.com/photo-1591604466107-ec97de577aff?w=600&q=80',
//     duration: '6:15',
//   },
// ]

const features = [
  { icon: '🎬', title: 'Cinematic Style', desc: 'Shot on professional cinema cameras with anamorphic lenses for that film-like quality.' },
  { icon: '🎵', title: 'Custom Soundtrack', desc: 'Music carefully chosen or composed to match the mood and emotion of your day.' },
  { icon: '✂️', title: 'Expert Editing', desc: 'Color graded and edited to create a seamless, emotional narrative of your wedding.' },
  { icon: '📦', title: 'Multiple Deliverables', desc: 'Feature film, highlight reel, ceremony edit, and social media cuts — all included.' },
]

export default function WeddingFilms() {
  const navigate = useNavigate()
  const [couples, setCouples] = useState([])
  const [loading, setLoading] = useState(true)
  // const [packages, setPackages] = useState([])

  useEffect(() => {
    fetch('/api/wedding-films/public')
      .then(r => r.json())
      .then(data => { if (data.status === 'success') setCouples(data.data) })
      .catch(console.error)
      .finally(() => setLoading(false))
    // fetch('/api/packages/public?shoot_type=wedding%20films')
    //   .then(r => r.json())
    //   .then(data => { if (data.status === 'success') setPackages(data.data) })
    //   .catch(console.error)
  }, [])


  const [activeTab, setActiveTab] = useState('Wedding Reel');

const filmTabs = [
  'Wedding Reel',
  'Wedding Trailer',
  'Wedding Films'
];

const filteredCouples = couples.filter(couple =>
  (couple.shoot_type || couple.film_type || '')
    .toLowerCase()
    .trim() === activeTab.toLowerCase()
);


  return (
    <main>
      <section className="page-hero" style={{ backgroundImage: "url('/WeddingFilm/header.jpg')" }}>
        <div className="page-hero-overlay" />
        <div className="page-hero-content">
          <p className="label">Cinematic Storytelling</p>
          <h1>Wedding Films</h1>
          <p>Your love story, told like a movie</p>
        </div>
      </section>

      <section className="page-intro">
        <div className="intro-text">
          <p className="label">The Art</p>
          <h2>Cinema-Quality Wedding Films</h2>
          <div className="divider" style={{ margin: '20px 0' }} />
          <p>A wedding film is more than a recording — it's a cinematic experience. We capture the vows you whispered, the music that moved you, and the moments that made your day unforgettable.</p>
          <p>Years from now, you'll press play and be transported right back to that day.</p>
          <button className="btn-primary" style={{ marginTop: '28px' }} onClick={() => navigate('/contact')}>Enquire About Films</button>
        </div>
        <div className="intro-image">
          <img src="https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=700&q=80" alt="Wedding film" />
        </div>
      </section>

      {/* Couple Folders */}
      {/* <section className="films-showcase" style={{ backgroundImage: "url('/WeddingFilm/background.jpg')" }}>
        <div className="section-header">
          <p className="label">Portfolio</p>
          <h2>Featured Films</h2>
          <div className="divider" />
        </div>
        <CoupleFolder couples={couples} basePath="/wedding-films" showDuration loading={loading} />
      </section> */}

      {/* YouTube Wedding Films */}

{/* YouTube Wedding Films */}
<section
  className="films-showcase"
  style={{ backgroundImage: "url('/WeddingFilm/background.jpg')" }}
>
  <div className="section-header">
    <p className="label">Portfolio</p>
    <h2>Featured Films</h2>
    <div className="divider" />
    <p className="films-description">
      Every love story deserves to be remembered beautifully.
    </p>
  </div>

  {/* Film Category Tabs */}
  <div className="film-tabs">
    {filmTabs.map(tab => (
      <button
        key={tab}
        className={`film-tab ${activeTab === tab ? 'active' : ''}`}
        onClick={() => setActiveTab(tab)}
      >
        {tab}
      </button>
    ))}
  </div>

  {/* Video Gallery */}
  {loading ? (
    <div className="couple-folders-loading">
      <div className="spinner-gold" />
    </div>
  ) : (
    <div className="youtube-films-grid">

      {filteredCouples
        .filter(couple => couple.drive_folder_link)
        .map(couple => {
          const videoId = couple.drive_folder_link.match(
            /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([^&?/]+)/
          )?.[1];

          if (!videoId) return null;

          return (
            <a
              key={couple.id}
              href={couple.drive_folder_link}
              target="_blank"
              rel="noopener noreferrer"
              className="youtube-film-card"
            >
              <div className="youtube-film-thumbnail">

                <img
                  src={`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`}
                  alt={`${couple.names} Wedding Film`}
                  loading="lazy"
                />

                <div className="film-image-shade" />

                <span className="film-tag">
                  {activeTab.toUpperCase()}
                </span>

                <div className="youtube-film-overlay">
                  <div className="youtube-play-btn">
                    <span>▶</span>
                  </div>
                </div>

                <span className="film-watch-label">
                  WATCH FILM ↗
                </span>

              </div>

              <div className="youtube-film-info">

                <div className="film-title-row">
                  <div>
                    <span className="film-subtitle">
                      A BEAUTIFUL BEGINNING
                    </span>
                    <h3>{couple.names}</h3>
                  </div>

                  <span className="film-arrow">↗</span>
                </div>

                <div className="film-card-footer">
                  <span>⌖ {couple.location}</span>
                  {couple.duration && (
                    <span>◷ {couple.duration}</span>
                  )}
                </div>

              </div>
            </a>
          );
        })}

      {filteredCouples.filter(c => c.drive_folder_link).length === 0 && (
        <div className="films-empty">
          <span>✧</span>
          <h3>Coming Soon</h3>
          <p>Beautiful moments are being added to this collection.</p>
        </div>
      )}

    </div>
  )}
</section>


      {/* Features */}
      <section className="film-features" style={{ backgroundImage: "url('/WeddingFilm/background.jpg')" }}>
        <div className="section-header">
          <p className="label">Our Approach</p>
          <h2>What Sets Us Apart</h2>
          <div className="divider" />
        </div>
        <div className="features-grid">
          {features.map(f => (
            <div key={f.title} className="feature-card">
              <span className="feat-icon">{f.icon}</span>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Packages */}
      {/*<section className="film-packages">
        <div className="section-header">
          <p className="label">Pricing</p>
          <h2>Film Packages</h2>
          <div className="divider" />
        </div>
        <div className="film-pkg-grid">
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
      </section>*/}
    </main>
  )
}
