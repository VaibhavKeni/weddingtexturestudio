import { useNavigate } from 'react-router-dom'
import './CoupleFolder.css'

function thumbUrl(url) {
  if (!url) return url
  const clean = url.replace(/&amp;/g, '&')
  // lh3 URL already (from backend fixCoverUrl or drive-photos)
  const lh3id = clean.match(/\/d\/([a-zA-Z0-9_-]+)=/)?.[1]
  if (lh3id) return `/api/img?url=${encodeURIComponent(`https://lh3.googleusercontent.com/d/${lh3id}=w300`)}`
  // drive.google.com URL
  const id = clean.match(/[?&]id=([^&]+)/)?.[1] || clean.match(/\/d\/([a-zA-Z0-9_-]+)/)?.[1]
  if (id) return `/api/img?url=${encodeURIComponent(`https://lh3.googleusercontent.com/d/${id}=w300`)}`
  if (url.includes('cloudinary.com')) return url.replace('/upload/', '/upload/w_300,c_fill,q_auto,f_auto/')
  return url
}

export default function CoupleFolder({ couples, basePath, showDuration = false, loading = false }) {
  const navigate = useNavigate()

  if (loading) return <div className="couple-folders-loading"><div className="spinner-gold" /></div>
  if (!couples.length) return <div className="couple-folders-empty">No galleries yet.</div>

  return (
    <div className="couple-folders">
      {couples.map(couple => {
        const key = couple.slug || couple.id
        const photos = Array.isArray(couple.photos) ? couple.photos : (couple.photos ? JSON.parse(couple.photos) : [])
        const previewSrcs = photos.length > 0 ? photos.slice(0, 3) : (couple.cover ? [couple.cover] : [])
        const date = couple.event_date || couple.date || ''
        return (
          <div key={key} className="folder-card" onClick={() => navigate(`${basePath}/${key}`)}>
            <div className="folder-tab" />
            <div className="folder-body">
              <div className="folder-preview">
                {previewSrcs.map((src, i) => (
                  <img key={i} src={thumbUrl(src)} alt="" className={`preview-img preview-${i}`}
                    loading={i === 0 ? 'eager' : 'lazy'}
                    fetchpriority={i === 0 ? 'high' : 'low'}
                    decoding="async"
                    width="200" height="150"
                  />
                ))}
                <div className="folder-count">{photos.length > 0 ? `${photos.length} Photos` : 'View Gallery'}</div>
              </div>
              <div className="folder-info">
                <h3>{couple.names}</h3>
                <div className="folder-meta">
                  <span>📍 {couple.location}</span>
                  <span>🗓 {date}</span>
                  {showDuration && couple.duration && <span>🎬 {couple.duration}</span>}
                </div>
                <span className="folder-cta">Open Gallery →</span>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
