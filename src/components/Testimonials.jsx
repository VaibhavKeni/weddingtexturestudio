import { useState, useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import './Testimonials.css'

const fallback = [
  { id: 1, text: 'Wedding Texture Studio captured every emotion of our special day beautifully. The photos are absolutely stunning and we will cherish them forever.', names: 'Priya & Rahul', location: 'Mumbai' },
  { id: 2, text: 'From the first meeting to the final delivery, the experience was seamless. Our wedding album is a true work of art that tells our love story perfectly.', names: 'Sneha & Arjun', location: 'Pune' },
  { id: 3, text: 'The team has an incredible eye for detail. They captured moments we did not even notice happening. Every photo feels like a painting.', names: 'Ananya & Vikram', location: 'Delhi' },
  { id: 4, text: 'Absolutely blown away by the quality and creativity. Our couple shoot was so comfortable and fun, and the results exceeded all our expectations.', names: 'Meera & Karan', location: 'Bangalore' },
]

export default function Testimonials() {
  const [active, setActive]   = useState(0)
  const sectionRef = useRef()
  const cardRefs   = useRef([])
  const barRef     = useRef()
  const activeRef  = useRef(0)

  // set initial card states
  useEffect(() => {
    const cards = cardRefs.current.filter(Boolean)
    gsap.set(cards, { opacity: 0, y: 60, scale: 0.96 })
    if (cards[0]) gsap.set(cards[0], { opacity: 1, y: 0, scale: 1 })
    if (barRef.current) gsap.set(barRef.current, { scaleX: 1 / fallback.length })
  }, [])

  const switchTo = (next) => {
    const cards = cardRefs.current.filter(Boolean)
    const prev  = activeRef.current
    if (next === prev || !cards[prev] || !cards[next]) return

    const goingForward = next > prev
    gsap.to(cards[prev], { opacity: 0, y: goingForward ? -50 : 50, scale: 1.03, duration: 0.35, ease: 'power1.in' })
    gsap.fromTo(cards[next],
      { opacity: 0, y: goingForward ? 60 : -60, scale: 0.96 },
      { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: 'power2.out', delay: 0.2 }
    )
    if (barRef.current) gsap.to(barRef.current, { scaleX: (next + 1) / fallback.length, duration: 0.4 })
    activeRef.current = next
    setActive(next)
  }

  // drive card index from scroll position within section
  useEffect(() => {
    const onScroll = () => {
      const section = sectionRef.current
      if (!section) return
      const { top, height } = section.getBoundingClientRect()
      // progress 0→1 as section scrolls through viewport
      const progress = Math.max(0, Math.min(1, -top / (height - window.innerHeight)))
      const index = Math.min(
        Math.floor(progress * fallback.length),
        fallback.length - 1
      )
      if (index !== activeRef.current) switchTo(index)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <section className="testimonials" ref={sectionRef}>
      <div className="t-sticky">
        <div className="t-progress-track">
          <div className="t-progress-bar" ref={barRef} />
        </div>

        <div className="t-header">
          <p className="label">Kind Words</p>
          <h2>What Couples Say</h2>
          <div className="divider" />
        </div>

        <div className="t-stage">
          {fallback.map((t, i) => (
            <div key={t.id} className="t-card" ref={el => { cardRefs.current[i] = el }}>
              <span className="quote">"</span>
              <p className="t-text">{t.text}</p>
              <div className="testimonial-author">
                <strong>{t.names}</strong>
                <span>{t.location}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="t-dots">
          {fallback.map((_, i) => (
            <span key={i} className={`t-dot ${i === active ? 't-dot--active' : ''}`}
              onClick={() => switchTo(i)} />
          ))}
        </div>
      </div>
    </section>
  )
}
