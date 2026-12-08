import { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import './Gallery.css'

// Shuffle array with a fixed seed so order is consistent per session
function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Distribute into N columns always picking the shortest one
function toColumns(photos, n) {
  const cols   = Array.from({ length: n }, () => [])
  const totals = new Array(n).fill(0)
  photos.forEach(p => {
    const ratio = p.height && p.width ? p.height / p.width : 1
    const col   = totals.indexOf(Math.min(...totals))
    cols[col].push(p)
    totals[col] += ratio
  })
  return cols
}

export default function Gallery() {
  const [photos,   setPhotos]   = useState([])
  const [active,   setActive]   = useState(null)
  const [activeIdx,setActiveIdx]= useState(0)
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    fetch('/api/gallery/public')
      .then(r => r.json())
      .then(d => {
        if (d.status === 'success') {
          const mixed = shuffle(d.photos)
          // Interleave: ensure no two same-orientation photos sit next to each other
          const portrait  = mixed.filter(p => p.height > p.width)
          const landscape = mixed.filter(p => p.width >= p.height)
          const interleaved = []
          const max = Math.max(portrait.length, landscape.length)
          for (let i = 0; i < max; i++) {
            if (portrait[i])  interleaved.push(portrait[i])
            if (landscape[i]) interleaved.push(landscape[i])
          }
          setPhotos(interleaved)
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  // 3 balanced columns, mixed orientations
  const cols = useMemo(() => toColumns(photos, 3), [photos])

  const observer = useRef(null)
  useEffect(() => {
    observer.current = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('g-item--visible')
          observer.current.unobserve(e.target)
        }
      })
    }, { threshold: 0.1 })
    return () => observer.current?.disconnect()
  }, [])

  const open = (photo) => {
    setActive(photo)
    setActiveIdx(photos.findIndex(p => p.thumb === photo.thumb))
  }

  const navigate = useCallback((dir) => {
    const next = (activeIdx + dir + photos.length) % photos.length
    setActive(photos[next])
    setActiveIdx(next)
  }, [activeIdx, photos])

  useEffect(() => {
    if (!active) return
    const h = (e) => {
      if (e.key === 'Escape')     setActive(null)
      if (e.key === 'ArrowRight') navigate(1)
      if (e.key === 'ArrowLeft')  navigate(-1)
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [active, navigate])

  return (
    <section id="gallery" className="gallery-section">
      <div className="g-orb" />
      <div className="gallery-header">
        <span className="label">Our Work</span>
        <h2>A Glimpse of Forever</h2>
        <p className="gallery-subtitle">
          Every frame tells a story — moments frozen in time, emotions captured in light.
        </p>
        <div className="divider" />
      </div>

      {loading ? (
        <div className="g-masonry">
          {[
            [1.5, 0.667, 1.5],
            [0.667, 1.5, 0.667],
            [1.5, 0.667, 1.5],
          ].map((col, c) => (
            <div key={c} className="g-col">
              {col.map((r, i) => (
                <div key={i} className="g-item skeleton">
                  <div style={{ paddingBottom: `${r * 100}%` }} />
                </div>
              ))}
            </div>
          ))}
        </div>
      ) : photos.length === 0 ? (
        <div className="g-empty">No photos yet</div>
      ) : (
        <div className="g-masonry">
          {cols.map((col, c) => (
            <div key={c} className="g-col">
              {col.map((photo, i) => {
                const pb = photo.height && photo.width
                  ? (photo.height / photo.width) * 100
                  : 100
                return (
                  <div key={i} className="g-item g-item--hidden" onClick={() => open(photo)}
                    ref={el => { if (el) observer.current?.observe(el) }}>
                    <div className="g-ratio" style={{ paddingBottom: `${pb}%` }}>
                      <img src={photo.thumb} alt={photo.name || ''} loading="lazy" />
                      <div className="g-overlay">
                        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
                          <circle cx="11" cy="11" r="8"/>
                          <path d="m21 21-4.35-4.35M11 8v6M8 11h6"/>
                        </svg>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      )}

      {active && (
        <div className="lightbox" onClick={() => setActive(null)}>
          <button className="lb-close" onClick={() => setActive(null)}>✕</button>
          <button className="lb-prev" onClick={e => { e.stopPropagation(); navigate(-1) }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6"/></svg>
          </button>
          <div className="lb-wrap" onClick={e => e.stopPropagation()}>
            <img src={active.full} alt={active.name || ''} />
          </div>
          <button className="lb-next" onClick={e => { e.stopPropagation(); navigate(1) }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6"/></svg>
          </button>
          <span className="lb-counter">{activeIdx + 1} / {photos.length}</span>
        </div>
      )}
    </section>
  )
}
