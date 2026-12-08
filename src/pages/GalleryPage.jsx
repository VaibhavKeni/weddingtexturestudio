import Gallery from '../components/Gallery'
import './PageHero.css'

export default function GalleryPage() {
  return (
    <main>
      <div className="page-hero" style={{ backgroundImage: "url('/Gallary/Header.jpg')" }}>
        <div className="page-hero-overlay" />
        <div className="page-hero-content">
          <span className="label">Our Portfolio</span>
          <h1>Gallery</h1>
        </div>
      </div>
      <Gallery />
    </main>
  )
}
