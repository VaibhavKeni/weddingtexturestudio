import { useState, useEffect } from 'react'
import './Hero.css'

const slides = [
  'https://images.unsplash.com/photo-1519741497674-611481863552?w=1600&q=80',
  'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=1600&q=80',
  'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=1600&q=80',
]

export default function Hero() {
  const [current, setCurrent] = useState(0)
  const [showContent, setShowContent] = useState(false)

  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent(i => (i + 1) % slides.length)
    }, 3500)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const onScroll = () => setShowContent(window.scrollY > 10)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <section id="home" className="hero">
      {slides.map((src, i) => (
        <div
          key={src}
          className={`hero-slide ${i === current ? 'active' : ''}`}
          style={{ backgroundImage: `url(${src})` }}
        />
      ))}
      <div className="hero-overlay" />

      <div className={`hero-content ${showContent ? 'visible' : ''}`}>
        <p className="hero-sub">Capturing Timeless Moments</p>
        <h1>Wedding Texture Studio</h1>
        <p className="hero-desc">
          Elegant wedding &amp; portrait photography that tells your unique love story
        </p>
        <div className="hero-btns">
          <button onClick={() => scrollTo('weddings')} className="btn-primary">View Weddings</button>
          <button onClick={() => scrollTo('contact')} className="btn-outline">Book a Session</button>
        </div>
      </div>

      <div className="hero-scroll" onClick={() => scrollTo('services')}>
        <span />
      </div>

      <div className="hero-dots">
        {slides.map((_, i) => (
          <button key={i} className={`dot ${i === current ? 'active' : ''}`} onClick={() => setCurrent(i)} />
        ))}
      </div>
    </section>
  )
}
