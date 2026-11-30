import { useNavigate } from 'react-router-dom'
import './CoupleFolder.css'

export default function CoupleFolder({ couples, basePath, showDuration = false }) {
  const navigate = useNavigate()

  return (
    <div className="couple-folders">
      {couples.map(couple => (
        <div
          key={couple.id}
          className="folder-card"
          onClick={() => navigate(`${basePath}/${couple.id}`)}
        >
          {/* Folder tab */}
          <div className="folder-tab" />

          {/* Folder body */}
          <div className="folder-body">
            {/* Stacked photos preview */}
            <div className="folder-preview">
              {couple.photos.slice(0, 3).map((src, i) => (
                <img
                  key={i}
                  src={src}
                  alt=""
                  className={`preview-img preview-${i}`}
                  loading="lazy"
                />
              ))}
              <div className="folder-count">
                {couple.photos.length} Photos
              </div>
            </div>

            {/* Info */}
            <div className="folder-info">
              <h3>{couple.names}</h3>
              <div className="folder-meta">
                <span>📍 {couple.location}</span>
                <span>🗓 {couple.date}</span>
                {showDuration && couple.duration && (
                  <span>🎬 {couple.duration}</span>
                )}
              </div>
              <span className="folder-cta">Open Gallery →</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
