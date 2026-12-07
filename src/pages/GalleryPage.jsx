import Gallery from '../components/Gallery'
import './PageHero.css'

export default function GalleryPage() {
  return (
    <main>
      <div className="page-hero" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=1600&q=80')" }}>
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
