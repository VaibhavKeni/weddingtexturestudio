import { useNavigate } from 'react-router-dom'
import './CoupleFolder.css'

function thumbUrl(url) {
  if (!url || !url.includes('cloudinary.com')) return url
  return url.replace('/upload/', '/upload/w_400,c_fill,q_auto,f_auto/')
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
        const date = couple.event_date || couple.date || ''
        return (
          <div key={key} className="folder-card" onClick={() => navigate(`${basePath}/${key}`)}>
            <div className="folder-tab" />
            <div className="folder-body">
              <div className="folder-preview">
                {photos.slice(0, 3).map((src, i) => (
                  <img key={i} src={thumbUrl(src)} alt="" className={`preview-img preview-${i}`} loading="lazy" />
                ))}
                <div className="folder-count">{photos.length} Photos</div>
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
