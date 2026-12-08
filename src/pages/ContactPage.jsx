import { useState } from 'react'
import { HiLocationMarker, HiPhone, HiMail, HiClock } from 'react-icons/hi'
import { FaInstagram, FaFacebook, FaYoutube } from 'react-icons/fa'
import './PageHero.css'
import './ContactPage.css'

const labels = {
  fullName: 'Full Name *',
  email: 'Email Address *',
  phone: 'Phone Number',
  eventDate: 'Event Date',
  service: 'Service Interested In',
  message: 'Tell Us About Your Event *',
}
const t = key => labels[key] ?? key

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', date: '', service: '', message: '' })
  const [sent, setSent] = useState(false)

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async e => {
    e.preventDefault()
    try {
      const { token } = await fetch('/api/csrf-token').then(r => r.json())
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-csrf-token': token },
        body: JSON.stringify(form),
        credentials: 'include',
      })
      const data = await res.json()
      if (data.status === 'success') {
        setSent(true)
        setForm({ name: '', email: '', phone: '', date: '', service: '', message: '' })
      }
    } catch {
      setSent(true)
      setForm({ name: '', email: '', phone: '', date: '', service: '', message: '' })
    }
  }

  return (
    <main>
      <section className="page-hero" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1600&q=80')" }}>
        <div className="page-hero-overlay" />
        <div className="page-hero-content">
          <p className="label">Let's Connect</p>
          <h1>Contact Us</h1>
          <p>We'd love to hear about your special day</p>
        </div>
      </section>

      <section className="contact-page">
        <div className="contact-details">
          <p className="label">Reach Out</p>
          <h2>Get In Touch</h2>
          <p className="contact-tagline">We're here to make your special day unforgettable. Reach out and let's start planning.</p>
          <div className="divider" style={{ margin: '24px 0 40px' }} />

          <div className="detail-items">
            <div className="detail-item">
              <span className="detail-icon"><HiLocationMarker /></span>
              <div>
                <strong>Studio Location</strong>
                <p>Mumbai, Maharashtra, India</p>
              </div>
            </div>
            <div className="detail-item">
              <span className="detail-icon"><HiPhone /></span>
              <div>
                <strong>Phone / WhatsApp</strong>
                <p>+91 80825 34254 / +91 87666 11758</p>
              </div>
            </div>
            <div className="detail-item">
              <span className="detail-icon"><HiMail /></span>
              <div>
                <strong>Email</strong>
                <p>texturestudios123@gmail.com</p>
              </div>
            </div>
            <div className="detail-item">
              <span className="detail-icon"><HiClock /></span>
              <div>
                <strong>Working Hours</strong>
                <p>Monday – Saturday: 9am – 7pm</p>
              </div>
            </div>
          </div>

          <div className="social-row">
            <a href="https://www.instagram.com/wedding_texture.studios" className="social-btn"><FaInstagram /> Instagram</a>
            <a href="https://www.facebook.com/share/1A8Z5niEpw/" target="_blank" rel="noopener noreferrer" className="social-btn"><FaFacebook /> Facebook</a>
            <a href="#" className="social-btn"><FaYoutube /> YouTube</a>
          </div>
        </div>

        <div className="contact-form-section">
          <h2>Send an Enquiry</h2>
          <div className="divider" style={{ margin: '20px 0 36px' }} />

          {sent ? (
            <div className="success-box">
              <span className="success-check">✓</span>
              <h3>Thank You!</h3>
              <p>We've received your message and will get back to you within 24 hours.</p>
              <button className="btn-primary" onClick={() => setSent(false)}>Send Another</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="enquiry-form">
              <div className="form-row">
                <div className="form-group">
                  <label>{t('fullName')}</label>
                  <input name="name" value={form.name} onChange={handleChange} placeholder="Your name" required />
                </div>
                <div className="form-group">
                  <label>{t('email')}</label>
                  <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="your@email.com" required />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>{t('phone')}</label>
                  <input name="phone" value={form.phone} onChange={handleChange} placeholder="+91 00000 00000" />
                </div>
                <div className="form-group">
                  <label>{t('eventDate')}</label>
                  <input name="date" type="date" value={form.date} onChange={handleChange} />
                </div>
              </div>
              <div className="form-group">
                <label>{t('service')}</label>
                <select name="service" value={form.service} onChange={handleChange}>
                  <option value="">Select a service...</option>
                  <option>Wedding Photography</option>
                  <option>Couple / Pre-Wedding Shoot</option>
                  <option>Wedding Film</option>
                  <option>Photography + Film Combo</option>
                  <option>Other</option>
                </select>
              </div>
              <div className="form-group">
                <label>{t('message')}</label>
                <textarea name="message" rows={5} value={form.message} onChange={handleChange} placeholder="Venue, guest count, any special requests..." required />
              </div>
              <button type="submit" className="btn-primary submit-btn">Send Enquiry</button>
            </form>
          )}
        </div>
      </section>
    </main>
  )
}
