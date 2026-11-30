import { useState } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { weddingCouples, coupleShoots, weddingFilmCouples } from '../data/couples'
import './CoupleDetail.css'

const allData = [...weddingCouples, ...coupleShoots, ...weddingFilmCouples]

export default function CoupleDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const [lightbox, setLightbox] = useState(null)
  const [activeFilm, setActiveFilm] = useState(null)

  const isFilms = location.pathname.includes('wedding-films')
  const isCouple = location.pathname.includes('couple-shoots')

  const backPath  = isFilms ? '/wedding-films' : isCouple ? '/couple-shoots' : '/weddings'
  const backLabel = isFilms ? 'Wedding Films'  : isCouple ? 'Couple Shoots'  : 'Weddings'

  const couple = allData.find(c => c.id === id)

  if (!couple) {
    return (
      <main className="detail-not-found">
        <h2>Gallery not found</h2>
        <button className="btn-primary" onClick={() => navigate('/weddings')}>Go Back</button>
      </main>
    )
  }

  return (
    <main className="couple-detail">

      {/* Hero */}
      <section className="detail-hero" style={{ backgroundImage: `url(${couple.cover})` }}>
        <div className="detail-hero-overlay" />
        <div className="detail-hero-content">
          <button className="back-btn" onClick={() => navigate(backPath)}>← {backLabel}</button>
          <p className="label">{isFilms ? 'Films' : 'Gallery'}</p>
          <h1>{couple.names}</h1>
          <div className="detail-meta">
            <span>📍 {couple.location}</span>
            <span>🗓 {couple.date}</span>
            {couple.duration && <span>🎬 {couple.duration}</span>}
          </div>
        </div>
      </section>

      {/* ── FILMS SECTION (only for wedding-films route) ── */}
      {isFilms && couple.films && (
        <section className="films-section">
          <div className="films-section-header">
            <p className="label">Watch</p>
            <h2>Films in this Folder</h2>
            <div className="divider" style={{ margin: '16px 0 0' }} />
          </div>

          <div className="films-list">
            {couple.films.map((film, i) => (
              <div key={i} className="film-row">
                {/* Thumbnail + play */}
                <div className="film-row-thumb" onClick={() => setActiveFilm(film)}>
                  <img src={film.thumb} alt={film.title} />
                  <div className="film-row-play">▶</div>
                  <span className="film-row-duration">{film.duration}</span>
                </div>

                {/* Info */}
                <div className="film-row-info">
                  <h3>{film.title}</h3>
                  <p>{couple.names} · {couple.location} · {couple.date}</p>
                  <button className="watch-btn" onClick={() => setActiveFilm(film)}>
                    ▶ Watch Film
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── PHOTO GRID ── */}
      <section className="detail-gallery">
        <div className="detail-gallery-header">
          <p className="label">Behind the Scenes</p>
          <h2>Photos</h2>
          <div className="divider" style={{ margin: '16px 0 0' }} />
        </div>
        <div className="detail-grid">
          {couple.photos.map((src, i) => (
            <div key={i} className="detail-item" onClick={() => setLightbox(src)}>
              <img src={src} alt={`${couple.names} ${i + 1}`} loading="lazy" />
              <div className="detail-overlay"><span>View</span></div>
            </div>
          ))}
        </div>

        <div className="detail-actions">
          <button className="btn-primary" onClick={() => navigate('/contact')}>
            Book a Similar Session
          </button>
          <button className="btn-back" onClick={() => navigate(backPath)}>
            ← Back to {backLabel}
          </button>
        </div>
      </section>

      {/* ── VIDEO MODAL ── */}
      {activeFilm && (
        <div className="video-modal" onClick={() => setActiveFilm(null)}>
          <div className="video-modal-box" onClick={e => e.stopPropagation()}>
            <div className="video-modal-header">
              <div>
                <h3>{activeFilm.title}</h3>
                <p>{couple.names} · {couple.duration}</p>
              </div>
              <button className="vm-close" onClick={() => setActiveFilm(null)}>✕</button>
            </div>
            <div className="video-embed">
              <iframe
                src={`https://www.youtube.com/embed/${activeFilm.youtubeId}?autoplay=1&rel=0`}
                title={activeFilm.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}

      {/* ── PHOTO LIGHTBOX ── */}
      {lightbox && (
        <div className="lightbox" onClick={() => setLightbox(null)}>
          <button className="lb-close" onClick={() => setLightbox(null)}>✕</button>
          <img src={lightbox.replace('w=800', 'w=1400')} alt="" />
        </div>
      )}
    </main>
  )
}
