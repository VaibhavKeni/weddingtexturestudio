import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import CustomCursor from './components/CustomCursor'
import { useState, useEffect } from 'react'
import { FaWhatsapp } from 'react-icons/fa'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Weddings from './pages/Weddings'
import CoupleShoot from './pages/CoupleShoot'
import WeddingFilms from './pages/WeddingFilms'
import FAQ from './pages/FAQ'
import AboutPage from './pages/AboutPage'
import ContactPage from './pages/ContactPage'
import CoupleDetail from './pages/CoupleDetail'
import GalleryPage from './pages/GalleryPage'
// import PackagesPage from './pages/PackagesPage'

function ScrollToTop() {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 300)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return (
    <div style={{ position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 9999, display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'center' }}>
      <a
        href="https://wa.me/918082534254"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp"
        style={{
          background: '#25D366', color: '#fff', border: 'none',
          borderRadius: '50%', width: '44px', height: '44px',
          fontSize: '1.5rem', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          textDecoration: 'none'
        }}
      >
        <FaWhatsapp />
      </a>
      {visible && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          style={{
            background: '#c9a84c', color: '#fff', border: 'none',
            borderRadius: '50%', width: '44px', height: '44px',
            fontSize: '1.3rem', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
          }}
          aria-label="Back to top"
        >↑</button>
      )}
    </div>
  )
}

function AnimatedRoutes() {
  const location = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [location.pathname])
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -18 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/weddings" element={<Weddings />} />
          <Route path="/couple-shoots" element={<CoupleShoot />} />
          <Route path="/wedding-films" element={<WeddingFilms />} />
          <Route path="/gallery" element={<GalleryPage />} />

          <Route path="/faq" element={<FAQ />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/weddings/:id" element={<CoupleDetail />} />
          <Route path="/couple-shoots/:id" element={<CoupleDetail />} />
          <Route path="/wedding-films/:id" element={<CoupleDetail />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  )
}
          {/* <Route path="/packages" element={<PackagesPage />} /> */}
export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <AnimatedRoutes />
      <Footer />
      <ScrollToTop />
      <CustomCursor />
    </BrowserRouter>
  )
}
