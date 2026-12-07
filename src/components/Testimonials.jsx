import { useState, useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './Testimonials.css'

gsap.registerPlugin(ScrollTrigger)

const fallback = [
  { id: 1, text: 'Wedding Texture Studio captured every emotion of our special day beautifully. The photos are absolutely stunning and we will cherish them forever.', names: 'Priya & Rahul', location: 'Mumbai' },
  { id: 2, text: 'From the first meeting to the final delivery, the experience was seamless. Our wedding album is a true work of art that tells our love story perfectly.', names: 'Sneha & Arjun', location: 'Pune' },
  { id: 3, text: 'The team has an incredible eye for detail. They captured moments we did not even notice happening. Every photo feels like a painting.', names: 'Ananya & Vikram', location: 'Delhi' },
  { id: 4, text: 'Absolutely blown away by the quality and creativity. Our couple shoot was so comfortable and fun, and the results exceeded all our expectations.', names: 'Meera & Karan', location: 'Bangalore' },
]

export default function Testimonials() {
  const [testimonials, setTestimonials] = useState([])
  const sectionRef = useRef()

  useEffect(() => {
    fetch('/api/testimonials/public')
      .then(r => r.json())
      .then(data => { if (data.status === 'success') setTestimonials(data.data) })
      .catch(() => {})
  }, [])

  const displayed = (testimonials.length >= 4 ? testimonials : fallback).slice(0, 4)

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const section = sectionRef.current
      if (!section) return
      const cards = section.querySelectorAll('.testimonial-card')
      const header = section.querySelector('.t-header')
      if (!cards.length) return

      const ctx = gsap.context(() => {
        // set initial states
        gsap.set(header, { opacity: 0, y: 30 })
        gsap.set(cards, { opacity: 0, y: 60, scale: 0.95 })

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: `+=${cards.length * 300 + 200}`,
            pin: true,
            pinSpacing: true,
            scrub: 1,
            anticipatePin: 1,
          }
        })

        // header first
        tl.to(header, { opacity: 1, y: 0, ease: 'none', duration: 0.4 })

        // then each card one by one left to right
        cards.forEach(card => {
          tl.to(card, { opacity: 1, y: 0, scale: 1, ease: 'none', duration: 0.5 }, '>')
        })
      })

      return () => ctx.revert()
    })

    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <section className="testimonials" ref={sectionRef}>
      <div className="t-header">
        <p className="label">Kind Words</p>
        <h2>What Couples Say</h2>
        <div className="divider" />
      </div>
      <div className="t-track">
        {displayed.map(t => (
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
