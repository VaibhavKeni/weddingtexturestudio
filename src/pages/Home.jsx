import { useNavigate } from 'react-router-dom'
import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, useInView, AnimatePresence } from 'framer-motion'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Testimonials from '../components/Testimonials'
import './Home.css'

gsap.registerPlugin(ScrollTrigger)

const services = [
  { title: 'Weddings',      img: '/Our Specialiteis/Weddings.jpg',      path: '/weddings' },
  { title: 'Couple Shoots', img: '/Our Specialiteis/Couple Shoot.jpg',  path: '/couple-shoots' },
  { title: 'Wedding Films', img: '/Our Specialiteis/Wedding Films.jpg', path: '/wedding-films' },
]

const fadeUp = {
  hidden: { opacity: 0, y: 60 },
  visible: (d = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: d } })
}
const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } }
}
const cardVariant = {
  hidden: { opacity: 0, y: 80, scale: 0.96 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } }
}

export default function Home() {
  const navigate = useNavigate()
  const [slide, setSlide]         = useState(0)
  const [prevSlide, setPrevSlide] = useState(null)
  const [gallery, setGallery]     = useState([])

  const heroRef         = useRef()
  const heroContentRef  = useRef()
  const overlayRef      = useRef()

  useEffect(() => {
    const onScroll = () => {
      if (!overlayRef.current) return
      const progress = Math.min(window.scrollY / window.innerHeight, 1)
      const opacity = 0.35 + progress * 0.35
      overlayRef.current.style.background = `linear-gradient(160deg, rgba(10,8,4,${opacity}) 0%, rgba(30,20,8,${opacity * 0.5}) 50%, rgba(10,8,4,${opacity}) 100%)`
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  const ctaRef          = useRef()
  const ctaBgRef        = useRef()
  // Horizontal gallery refs
  const hGallerySection = useRef()  // outer pinned wrapper
  const hGalleryTrack   = useRef()  // scrolling track

  const servicesRef    = useRef()
  const ctaContentRef  = useRef()
  const servicesInView = useInView(servicesRef,   { once: true, margin: '-80px' })
  const ctaInView      = useInView(ctaContentRef, { once: true, margin: '-80px' })

  const fallbackSlides = [
    { src: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=1600&q=80' },
    { src: 'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=1600&q=80' },
    { src: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=1600&q=80' },
  ]
  const heroSlides = gallery.length > 0 ? gallery : fallbackSlides

  useEffect(() => {
    fetch('/api/homepage/public')
      .then(r => r.json())
      .then(d => { if (d.status === 'success') setGallery(d.photos) })
      .catch(() => {})
  }, [])

  // ── 1. GSAP: Hero scrollytelling — items reveal tied to scroll progress
  useEffect(() => {
    const ctx = gsap.context(() => {
      const items = heroContentRef.current?.querySelectorAll('.hero-item')
      if (!items?.length) return

      gsap.set(items, { opacity: 0, y: 60 })

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: '+=600',
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          preventOverlaps: true,
          fastScrollEnd: true,
        }
      })

      items.forEach((el) => {
        tl.to(el, { opacity: 1, y: 0, ease: 'none' }, '>')
        tl.to({}, { duration: 0.3 }) // pause between each item
      })
    }, heroRef)
    return () => ctx.revert()
  }, [])

  // ── 2. GSAP: Services scrollytelling — rows reveal one by one on scroll
  useEffect(() => {
    const ctx = gsap.context(() => {
      const rows = servicesRef.current?.querySelectorAll('.svc-row')
      if (!rows?.length) return

      rows.forEach((row, i) => {
        const img  = row.querySelector('.svc-img')
        const text = row.querySelector('.svc-text')
        const imgOnLeft = i % 2 === 0
        gsap.set(img,  { opacity: 0, x: imgOnLeft ? '100%' : '-100%' })
        gsap.set(text, { opacity: 0, x: imgOnLeft ? '-30%' : '30%' })
      })

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: servicesRef.current,
          start: 'top top',
          end: `+=${rows.length * 400}`,
          pin: true,
          scrub: 1.5,
          anticipatePin: 1,
          preventOverlaps: true,
          fastScrollEnd: true,
        }
      })

      rows.forEach((row, i) => {
        const img  = row.querySelector('.svc-img')
        const text = row.querySelector('.svc-text')
        tl.to(img,  { opacity: 1, x: '0%', ease: 'none' }, i * 1.2)
        tl.to(text, { opacity: 1, x: '0%', ease: 'none' }, i * 1.2)
      })
    }, servicesRef)
    return () => ctx.revert()
  }, [])

  // ── 3. GSAP: Horizontal gallery
  useEffect(() => {
    if (gallery.length === 0) return
    const track   = hGalleryTrack.current
    const section = hGallerySection.current
    if (!track || !section) return

    let ctx
    const raf = requestAnimationFrame(() => {
      ctx = gsap.context(() => {
        gsap.to(track, {
          x: () => -(track.scrollWidth - window.innerWidth),
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => `+=${track.scrollWidth - window.innerWidth}`,
            pin: true,
            scrub: 1,
            anticipatePin: 1,
            preventOverlaps: true,
            fastScrollEnd: true,
            invalidateOnRefresh: true,
          }
        })
      })
    })

    return () => {
      cancelAnimationFrame(raf)
      ctx?.revert()
    }
  }, [gallery])

  // ── 4. GSAP: CTA parallax
  useEffect(() => {
    if (!ctaBgRef.current) return
    const ctx = gsap.context(() => {
      gsap.fromTo(ctaBgRef.current,
        { y: '-15%' },
        {
          y: '15%',
          ease: 'none',
          scrollTrigger: { trigger: ctaRef.current, start: 'top bottom', end: 'bottom top', scrub: true }
        }
      )
    })
    return () => ctx.revert()
  }, [])

  // Hero slideshow
  useEffect(() => {
    if (heroSlides.length < 2) return
    const t = setInterval(() => {
      setSlide(s => { setPrevSlide(s); return (s + 1) % heroSlides.length })
    }, 5000)
    return () => clearInterval(t)
  }, [heroSlides.length])

  // const prevSlideHandler = useCallback(() => {
  //   setPrevSlide(slide); setSlide(s => (s - 1 + heroSlides.length) % heroSlides.length)
  // }, [slide, heroSlides.length])

  // const nextSlideHandler = useCallback(() => {
  //   setPrevSlide(slide); setSlide(s => (s + 1) % heroSlides.length)
  // }, [slide, heroSlides.length])

  const [isMusicOn, setIsMusicOn] = useState(false);
const videoRef = useRef(null);

  return (
    <main>
      {/* ── HERO ── */}
      <section className="home-hero" ref={heroRef}>
         {/* <img src="/Hompage/Intro.jpg" alt="Hero" className="hero-bg-img" /> */}
        <video   ref={videoRef} className="hero-bg-img" autoPlay muted={!isMusicOn} loop={false}  playsInline  
          onLoadedMetadata={(e) => {
            // e.currentTarget.currentTime = 25;
            e.currentTarget.play().catch((err) => {
              console.log("Autoplay with sound blocked by browser", err);
            });
          }}
           onEnded={(e) => {
            // e.currentTarget.currentTime = 25;
            e.currentTarget.play();
          }}> 
            <source src="/Hompage/Intro.mp4" type="video/mp4" />
            Your browser does not support the video tag.
        </video>
        <button className="music-btn" onClick={() => setIsMusicOn(!isMusicOn)}>
            {isMusicOn ? "🔊 Music On" : "🔇 Music Off"}
        </button>
        {/* {heroSlides.map((photo, i) => (
          <div key={i}
            className={`hero-slide ${i === slide ? 'active' : ''} ${i === prevSlide ? 'prev' : ''}`}
            style={{ backgroundImage: `url(${photo.src})` }}  
          />
        ))} */}
        <div className="home-hero-overlay" ref={overlayRef} />

        <div className="home-hero-content" ref={heroContentRef}>
          <p className="label hero-item">Capturing Timeless Moments</p>
          <h1 className="hero-item">Wedding <em>Texture</em> Studio</h1>
          <p className="hero-desc hero-item">
            Elegant wedding &amp; portrait photography that tells your unique love story
          </p>
          <div className="hero-btns hero-item">
            <motion.button className="btn-primary"
              whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/weddings')}>View Weddings</motion.button>
            <motion.button className="btn-outline"
              whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/contact')}>Book a Session</motion.button>
          </div>
        </div>

        {/* <div className="hero-arrows">
          <motion.button className="hero-arrow" onClick={prevSlideHandler}
            whileHover={{ scale: 1.12 }} whileTap={{ scale: 0.92 }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M15 18l-6-6 6-6"/></svg>
          </motion.button>
          <motion.button className="hero-arrow" onClick={nextSlideHandler}
            whileHover={{ scale: 1.12 }} whileTap={{ scale: 0.92 }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9 18l6-6-6-6"/></svg>
          </motion.button>
        </div> */}

        <motion.div className="scroll-arrow"
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
          onClick={() => document.getElementById('services-preview')?.scrollIntoView({ behavior: 'smooth' })}>
          <span />
        </motion.div>
      </section>

      {/* ── SERVICES ── */}
      <section id="services-preview" className="services-preview" ref={servicesRef}>
        <div className="section-header">
          <p className="label">What We Do</p>
          <h2>Our Specialities</h2>
          <div className="divider" />
        </div>
        <div className="svc-rows">
          {services.map((s, i) => (
            <div key={s.title} className={`svc-row ${i % 2 === 1 ? 'svc-row--reverse' : ''}`}>
              <div className="svc-img">
                <img src={s.img} alt={s.title} />
              </div>
              <div className="svc-text">
                <p className="label">0{i + 1}</p>
                <h3>{s.title}</h3>
                <button className="btn-outline-dark" onClick={() => navigate(s.path)}>Explore →</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── HORIZONTAL GALLERY — pinned + scroll-driven ── */}
      <section className="hg-section" ref={hGallerySection}>
  {/* Horizontal track */}
  <ul className="hg-track" ref={hGalleryTrack}>

    {/* Intro card */}
    <li className="hg-intro">
      <span className="label">Our Work</span>
      <h2 className="hg-heading">Recent Captures</h2>
      <h3>Moments<br />We've<br />Captured</h3>
      <p>Scroll to explore →</p>
    </li>

    {gallery.slice(0, 10).map((photo, i) => (
      <li key={i} className="hg-card">
        <div className="hg-img-wrap">
          <div
            className="hg-img-inner"
            style={{ backgroundImage: `url(${photo.src})` }}
          />
        </div>
      </li>
    ))}

    {/* End card */}
    <li className="hg-end">
      <motion.button
        className="btn-primary"
        whileHover={{ scale: 1.04, y: -2 }}
        whileTap={{ scale: 0.97 }}
        onClick={() => navigate('/gallery')}
      >
        View Full Gallery
      </motion.button>
    </li>
  </ul>

  {/* Mobile fallback grid */}
  <div className="hg-mobile-grid">
    {gallery.slice(0, 10).map((photo, i) => (
      <div key={i} className="hg-mobile-item">
        <img
          src={photo.src}
          alt={photo.name || ''}
          loading="lazy"
        />
      </div>
    ))}

    <div className="center-btn" style={{ gridColumn: '1/-1' }}>
      <button
        className="btn-primary"
        onClick={() => navigate('/gallery')}
      >
        View Full Gallery
      </button>
    </div>
  </div>
</section>

      {/* ── TESTIMONIALS ── */}
      <Testimonials />
      <section className="cta-banner" ref={ctaRef}>
        <div className="cta-bg" ref={ctaBgRef} />
        <div className="cta-overlay" />
        <motion.div ref={ctaContentRef} className="cta-content"
          variants={fadeUp} initial="hidden"
          animate={ctaInView ? 'visible' : 'hidden'}>
          <h2>Your Love Story Deserves to be Told Beautifully</h2>
          <p>Limited dates available for upcoming months — book your session today</p>
          <motion.button className="btn-primary"
            whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.97 }}
            onClick={() => navigate('/contact')}>Get in Touch</motion.button>
        </motion.div>
      </section>
    </main>
  )
}
