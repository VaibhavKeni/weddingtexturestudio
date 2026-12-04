import { useState, useEffect } from 'react'
import './Testimonials.css'

export default function Testimonials() {
  const [testimonials, setTestimonials] = useState([])

  useEffect(() => {
    fetch('/api/testimonials/public')
      .then(r => r.json())
      .then(data => { if (data.status === 'success') setTestimonials(data.data) })
      .catch(console.error)
  }, [])

  if (!testimonials.length) return null

  return (
    <section className="testimonials">
      <div className="section-header">
        <p className="section-label">Kind Words</p>
        <h2>What Couples Say</h2>
        <div className="divider" />
      </div>
      <div className="testimonials-grid">
        {testimonials.map(t => (
          <div key={t.id} className="testimonial-card">
            <span className="quote">"</span>
            <p>{t.text}</p>
            <div className="testimonial-author">
              <strong>{t.names}</strong>
              <span>{t.location}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
