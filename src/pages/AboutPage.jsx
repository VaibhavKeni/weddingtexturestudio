import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './PageHero.css'
import './AboutPage.css'

gsap.registerPlugin(ScrollTrigger)

const pillars = [
  { num: '01', title: 'Authenticity', desc: "We never stage what isn't real. Every frame we capture is a genuine moment — a stolen glance, a quiet tear, a burst of laughter that no one planned." },
  { num: '02', title: 'Artistry', desc: 'Photography is our language. We compose with light, shadow, and emotion to create images that feel less like photographs and more like paintings.' },
  { num: '03', title: 'Presence', desc: "On your wedding day, we become invisible. Our goal is to be so unobtrusive that you forget we're there — until you see the photos." },
  { num: '04', title: 'Legacy', desc: "We're not just making photos. We're building an archive of your love story that your children and grandchildren will treasure." },
]

const journey = [
  { year: '2016', title: 'The Beginning', desc: 'Founded in Mumbai with a single camera and an obsession with honest storytelling.' },
  { year: '2018', title: 'Going Cinematic', desc: "Expanded into wedding films, bringing a director's eye to every love story we told." },
  { year: '2020', title: 'Destination Weddings', desc: 'Began travelling across India — Rajasthan, Goa, Kerala — capturing weddings in their most breathtaking settings.' },
  { year: '2023', title: 'Today', desc: 'A team of passionate storytellers, hundreds of weddings documented, and a commitment that never wavers.' },
]

const gear = [
  { name: 'Sony A7 IV',      type: 'Primary Camera' },
  { name: 'Canon R5',        type: 'Backup & Film' },
  { name: 'DJI Mavic 3',     type: 'Aerial Drone' },
  { name: 'Sigma Art 35mm',  type: 'Portrait Lens' },
  { name: 'Sony 85mm f/1.4', type: 'Bokeh & Emotion' },
  { name: 'Godox AD600',     type: 'Off-Camera Flash' },
]

export default function AboutPage() {
  const navigate     = useNavigate()
  const heroRef      = useRef()
  const manifestoRef = useRef()
  const pillarsRef   = useRef()
  const journeyRef   = useRef()
  const quoteRef     = useRef()
  const gearRef      = useRef()
  const ctaRef       = useRef()

  useEffect(() => {
    const ctx = gsap.context(() => {

      // Hero content fade up on load
      gsap.fromTo('.page-hero-content > *',
        { opacity: 0, y: 50 },
        { opacity: 1, y: 0, duration: 1, stagger: 0.2, ease: 'power3.out', delay: 0.3 }
      )

      // Manifesto image slide in from right
      gsap.fromTo('.manifesto-image',
        { opacity: 0, x: 80 },
        { opacity: 1, x: 0, duration: 1.1, ease: 'power3.out',
          scrollTrigger: { trigger: manifestoRef.current, start: 'top 65%' } }
      )

      // Manifesto lines reveal
      const lines = manifestoRef.current?.querySelectorAll('.manifesto-line')
      if (lines?.length) {
        gsap.fromTo(lines,
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, duration: 0.9, stagger: 0.2, ease: 'power3.out',
            scrollTrigger: { trigger: manifestoRef.current, start: 'top 70%' } }
        )
      }

      // Pillars header fade up
      gsap.fromTo('.pillars-header',
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out',
          scrollTrigger: { trigger: pillarsRef.current, start: 'top 75%' } }
      )

      // Pillars stagger in
      const cards = pillarsRef.current?.querySelectorAll('.pillar-card')
      if (cards?.length) {
        gsap.fromTo(cards,
          { opacity: 0, y: 60 },
          { opacity: 1, y: 0, duration: 0.7, stagger: 0.15, ease: 'power2.out',
            scrollTrigger: { trigger: pillarsRef.current, start: 'top 70%' } }
        )
      }

      // Journey header
      gsap.fromTo('.journey-header',
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out',
          scrollTrigger: { trigger: journeyRef.current, start: 'top 75%' } }
      )

      // Journey items slide in alternating
      const items = journeyRef.current?.querySelectorAll('.journey-item')
      if (items?.length) {
        items.forEach((item, i) => {
          gsap.fromTo(item,
            { opacity: 0, x: i % 2 === 0 ? -60 : 60 },
            { opacity: 1, x: 0, duration: 0.8, ease: 'power2.out',
              scrollTrigger: { trigger: item, start: 'top 80%' } }
          )
        })
      }


      // Quote text reveal
      gsap.fromTo('.quote-text',
        { opacity: 0, y: 50 },
        { opacity: 1, y: 0, duration: 1, ease: 'power3.out',
          scrollTrigger: { trigger: quoteRef.current, start: 'top 60%' } }
      )

      // Quote parallax
      if (quoteRef.current) {
        gsap.fromTo(quoteRef.current.querySelector('.quote-inner'),
          { y: '-8%' },
          { y: '8%', ease: 'none',
            scrollTrigger: { trigger: quoteRef.current, start: 'top bottom', end: 'bottom top', scrub: true } }
        )
      }

      // Gear left slide in
      gsap.fromTo('.gear-left',
        { opacity: 0, x: -60 },
        { opacity: 1, x: 0, duration: 0.9, ease: 'power2.out',
          scrollTrigger: { trigger: gearRef.current, start: 'top 70%' } }
      )

      // Gear items stagger
      const gearItems = gearRef.current?.querySelectorAll('.gear-item')
      if (gearItems?.length) {
        gsap.fromTo(gearItems,
          { opacity: 0, x: -30 },
          { opacity: 1, x: 0, duration: 0.5, stagger: 0.08, ease: 'power2.out',
            scrollTrigger: { trigger: gearRef.current, start: 'top 75%' } }
        )
      }
      // CTA content fade up
      gsap.fromTo('.about-cta-content',
        { opacity: 0, y: 60 },
        { opacity: 1, y: 0, duration: 1, ease: 'power3.out',
          scrollTrigger: { trigger: '.about-cta', start: 'top 70%' } }
      )
    })
    return () => ctx.revert()
  }, [])

  return (
    <main>
      {/* ── HERO ── */}
      <section className="page-hero" style={{ backgroundImage: "url('/About us/header.jpg')" }}>
        <div className="page-hero-overlay" />
        <div className="page-hero-content">
          <p className="label">Our Story</p>
          <h1>About Us</h1>
          <p>The people behind the lens</p>
        </div>
      </section>

      {/* ── MANIFESTO ── */}
      <section className="about-manifesto" ref={manifestoRef}>
        <div className="manifesto-inner">
          <p className="label">Who We Are</p>
          <h2 className="manifesto-line">We are Wedding Texture Studio.</h2>
          <h2 className="manifesto-line">A team of storytellers based in India,</h2>
          <h2 className="manifesto-line">obsessed with <em>light, emotion &amp; truth.</em></h2>
          <p className="manifesto-body manifesto-line">
            We believe your wedding day is one of the most layered, emotional, and beautiful days of your life.
            Our job is not to document it — it's to <strong>feel it with you</strong>, and translate that feeling
            into images and films that will move you for the rest of your lives.
          </p>
          <div className="manifesto-line">
            <button className="btn-primary" onClick={() => navigate('/contact')}>Start a Conversation</button>
          </div>
        </div>
        <div className="manifesto-image">
          <img src="/About us/intro.avif" alt="Behind the lens" />
          <div className="manifesto-img-tag">
            <span>Est. 2016</span>
            <span>Mumbai, India</span>
          </div>
        </div>
      </section>

      {/* ── PHILOSOPHY PILLARS ── */}
      <section className="about-pillars" ref={pillarsRef}>
        <div className="pillars-header">
          <p className="label">What We Stand For</p>
          <h2>Our Philosophy</h2>
          <div className="divider" />
        </div>
        <div className="pillars-grid">
          {pillars.map(p => (
            <div key={p.num} className="pillar-card">
              <span className="pillar-num">{p.num}</span>
              <h3>{p.title}</h3>
              <p>{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── JOURNEY TIMELINE ── */}
      <section className="about-journey" ref={journeyRef}>
        <div className="journey-header">
          <p className="label">How We Got Here</p>
          <h2>Our Journey</h2>
          <div className="divider" />
        </div>
        <div className="journey-track">
          <div className="journey-line" />
          {journey.map((j, i) => (
            <div key={j.year} className={`journey-item ${i % 2 === 0 ? 'journey-item--left' : 'journey-item--right'}`}>
              <div className="journey-dot" />
              <div className="journey-content">
                <span className="journey-year">{j.year}</span>
                <h3>{j.title}</h3>
                <p>{j.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>


      {/* ── CINEMATIC QUOTE ── */}
      <section className="about-quote" ref={quoteRef}>
        <div className="quote-inner" style={{ backgroundImage: "url('/About us/background.jpg')" }}>
          <div className="quote-overlay" />
        </div>
        <div className="quote-text">
          <span className="quote-mark">"</span>
          <p>We don't just take photographs.<br />We <em>preserve the feeling</em> of a moment<br />that will never come again.</p>
          <span className="quote-author">— Wedding Texture Studio</span>
        </div>
      </section>

      {/* ── GEAR ── */}
      {/* <section className="about-gear" ref={gearRef} style={{ backgroundImage: "url('/About us/our equipment.jpg')" }}>
        <div className="gear-left">
          <p className="label">What We Shoot With</p>
          <h2>Our Equipment</h2>
          <div className="divider" style={{ margin: '20px 0 32px' }} />
          <p className="gear-desc">We invest in the best tools so you get the best results. Every piece of gear is chosen for one reason — to serve your story.</p>
        </div>
        <div className="gear-right">
          {gear.map(g => (
            <div key={g.name} className="gear-item">
              <div className="gear-dot" />
              <div>
                <strong>{g.name}</strong>
                <span>{g.type}</span>
              </div>
            </div>
          ))}
        </div>
      </section> */}

      {/* ── CTA ── */}
      <section className="about-cta">
        <div className="about-cta-bg" style={{ backgroundImage: "url('/Wedding/Background.jpeg')" }} />
        <div className="about-cta-overlay" />
        <div className="about-cta-content">
          <p className="label">Let's Create Together</p>
          <h2>Your Story Deserves to be Told Beautifully</h2>
          <p>We'd love to hear about your day and how we can be part of it.</p>
          <div className="about-cta-btns">
            <button className="btn-primary" onClick={() => navigate('/contact')}>Book a Consultation</button>
            <button className="btn-outline" onClick={() => navigate('/gallery')}>View Our Work</button>
          </div>
        </div>
      </section>
    </main>
  )
}
