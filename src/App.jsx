import { BrowserRouter, Routes, Route } from 'react-router-dom'
import CustomCursor from './components/CustomCursor'
import { useState, useEffect } from 'react'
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

function ScrollToTop() {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 300)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  if (!visible) return null
  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      style={{
        position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 9999,
        background: '#c9a84c', color: '#fff', border: 'none',
        borderRadius: '50%', width: '44px', height: '44px',
        fontSize: '1.3rem', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
      }}
      aria-label="Back to top"
    >↑</button>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/weddings" element={<Weddings />} />
        <Route path="/couple-shoots" element={<CoupleShoot />} />
        <Route path="/wedding-films" element={<WeddingFilms />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/weddings/:id" element={<CoupleDetail />} />
        <Route path="/couple-shoots/:id" element={<CoupleDetail />} />
        <Route path="/wedding-films/:id" element={<CoupleDetail />} />
      </Routes>
      <Footer />
      <ScrollToTop />
      <CustomCursor />
    </BrowserRouter>
  )
}
