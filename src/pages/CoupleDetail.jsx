import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import './CoupleDetail.css'

function proxyUrl(lh3url) {
  if (!lh3url) return lh3url
  return `/api/img?url=${encodeURIComponent(lh3url)}`
}

function extractId(url) {
  if (!url) return null
  const clean = url.replace(/&amp;/g, '&')
  return clean.match(/\/d\/([a-zA-Z0-9_-]+)[=?]/)?.[1]
    || clean.match(/[?&]id=([^&]+)/)?.[1]
    || clean.match(/\/d\/([a-zA-Z0-9_-]+)/)?.[1]
    || null
}

function driveThumb(url, size = 'w300') {
  if (!url) return url
  const id = extractId(url)
  if (id) return proxyUrl(`https://lh3.googleusercontent.com/d/${id}=${size}`)
  if (url.includes('cloudinary.com')) return url.replace('/upload/', '/upload/w_300,c_fill,q_auto,f_auto/')
  return url
}

function coverUrl(url) {
  if (!url) return url
  const id = extractId(url)
  if (id) return proxyUrl(`https://lh3.googleusercontent.com/d/${id}=w1200`)
  if (url.includes('cloudinary.com')) return url.replace('/upload/', '/upload/w_1200,c_fill,q_auto,f_auto/')
  return url
}

function extractFolderId(link) {
  if (!link) return null
  // handle stored as JSON array string ["https://..."]
  try {
    const parsed = JSON.parse(link)
    if (Array.isArray(parsed)) link = parsed[0]
  } catch {}
  const match = link?.match(/folders\/([a-zA-Z0-9_-]+)/)
  return match ? match[1] : null
}

// Lazy image with blur placeholder
function LazyImg({ src, full, alt, onClick }) {
  const ref = useRef()
  const [loaded, setLoaded] = useState(false)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); obs.disconnect() } }, { rootMargin: '200px' })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])

  return (
    <div ref={ref} className="detail-item" onClick={onClick}
      style={{ background: '#1a1a1a', minHeight: '200px' }}>
      {inView && (
        <img src={src} alt={alt} decoding="async"
          style={{ opacity: loaded ? 1 : 0, transition: 'opacity 0.3s' }}
          onLoad={() => setLoaded(true)}
        />
      )}
      <div className="detail-overlay"><span>View</span></div>
    </div>
  )
}

export default function CoupleDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const [couple, setCouple] = useState(null)
  const [photos, setPhotos] = useState([])
  const [loading, setLoading] = useState(true)
  const [photosLoading, setPhotosLoading] = useState(false)
  const [lightbox, setLightbox] = useState(null)
  const [activeFilm, setActiveFilm] = useState(null)

  const isFilms = location.pathname.includes('wedding-films')
  const isCouple = location.pathname.includes('couple-shoots')

  const backPath  = isFilms ? '/wedding-films' : isCouple ? '/couple-shoots' : '/weddings'
  const backLabel = isFilms ? 'Wedding Films'  : isCouple ? 'Couple Shoots'  : 'Weddings'
  const apiPath   = isFilms ? 'wedding-films'  : isCouple ? 'couple-shoots'  : 'weddings'

  useEffect(() => {
    setLoading(true)
    fetch(`/api/${apiPath}/${id}`)
      .then(r => r.json())
      .then(data => {
        if (data.status === 'success') {
          const d = data.data
          const savedPhotos = Array.isArray(d.photos) ? d.photos : (d.photos ? JSON.parse(d.photos) : [])
          setCouple(d)
          if (savedPhotos.length > 0) {
            setPhotos(savedPhotos.map(u => (
              u.startsWith('/api/img') || u.startsWith('http')
                ? { thumb: u, full: u }
                : { thumb: driveThumb(u, 'w300'), full: driveThumb(u, 'w1200') }
            )))
          } else {
            const folderId = extractFolderId(d.drive_folder_link)
            if (folderId) {
              setPhotosLoading(true)
              fetch(`/api/drive-photos/public?folderId=${folderId}`)
                .then(r => r.json())
                .then(res => { if (res.status === 'success') setPhotos(res.photos.map(p => ({ thumb: p.thumb, full: p.full }))) })
                .catch(() => {})
                .finally(() => setPhotosLoading(false))
            }
          }
        } else setCouple(null)
      })
      .catch(() => setCouple(null))
      .finally(() => setLoading(false))
  }, [id, apiPath])

  if (loading) {
    return (
      <main className="detail-not-found">
        <div className="spinner-gold" style={{ margin: '0 auto' }} />
      </main>
    )
  }

  if (!couple) {
    return (
      <main className="detail-not-found">
        <h2>Gallery not found</h2>
        <button className="btn-primary" onClick={() => navigate(backPath)}>Go Back</button>
      </main>
    )
  }

  return (
    <main className="couple-detail">

      {/* Hero */}
      <section className="detail-hero">
        {couple.cover && <img src={couple.cover.startsWith('/api/img') ? couple.cover : coverUrl(couple.cover)} alt={couple.names} className="detail-hero-bg" fetchpriority="high" />}
        <div className="detail-hero-overlay" />
        <div className="detail-hero-content">
          <button className="back-btn" onClick={() => navigate(backPath)}>← {backLabel}</button>
          <p className="label">{isFilms ? 'Films' : 'Gallery'}</p>
          <h1>{couple.names}</h1>
          <div className="detail-meta">
            <span>📍 {couple.location}</span>
            <span>🗓 {couple.event_date}</span>
            {couple.duration && <span>🎬 {couple.duration}</span>}
          </div>
        </div>
      </section>

      {/* Films Section */}
      {isFilms && couple.films?.length > 0 && (
        <section className="films-section">
          <div className="films-section-header">
            <p className="label">Watch</p>
            <h2>Films in this Folder</h2>
            <div className="divider" style={{ margin: '16px 0 0' }} />
          </div>
          <div className="films-list">
            {couple.films.map((film, i) => (
              <div key={i} className="film-row">
                <div className="film-row-thumb" onClick={() => setActiveFilm(film)}>
                  <img src={film.thumb} alt={film.title} />
                  <div className="film-row-play">▶</div>
                  <span className="film-row-duration">{film.duration}</span>
                </div>
                <div className="film-row-info">
                  <h3>{film.title}</h3>
                  <p>{couple.names} · {couple.location} · {couple.event_date}</p>
                  <button className="watch-btn" onClick={() => setActiveFilm(film)}>▶ Watch Film</button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Photo Grid */}
      <section className="detail-gallery">
        <div className="detail-gallery-header">
          <p className="label">Behind the Scenes</p>
          <h2>Photos {photos.length > 0 && <span style={{ fontSize: '1rem', color: '#b8892a', fontWeight: 300 }}>({photos.length})</span>}</h2>
          <div className="divider" style={{ margin: '16px 0 0' }} />
        </div>
        {photosLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}><div className="spinner-gold" /></div>
        ) : (
          <div className="detail-grid">
            {photos.map((photo, i) => (
              <LazyImg key={i} src={photo.thumb} full={photo.full} alt={`${couple.names} ${i + 1}`} onClick={() => setLightbox(photo.full)} />
            ))}
          </div>
        )}
        <div className="detail-actions">
          <button className="btn-primary" onClick={() => navigate('/contact')}>Book a Similar Session</button>
          <button className="btn-back" onClick={() => navigate(backPath)}>← Back to {backLabel}</button>
        </div>
      </section>

      {/* Video Modal */}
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

      {/* Lightbox */}
      {lightbox && (
        <div className="lightbox" onClick={() => setLightbox(null)}>
          <button className="lb-close" onClick={() => setLightbox(null)}>✕</button>
          <img src={lightbox} alt="" />
        </div>
      )}
    </main>
  )
}
