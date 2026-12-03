import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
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
import ApiTest from './pages/ApiTest'
import AdminLogin from './pages/AdminLogin'
import AdminDashboard from './pages/AdminDashboard'

function Layout() {
  const location = useLocation()
  const isAdmin = location.pathname.startsWith('/admin') || location.pathname.startsWith('/WeddingAdmin')
  return (
    <>
      {!isAdmin && <Navbar />}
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
        <Route path="/api-test" element={<ApiTest />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/dashboard/:tab" element={<AdminDashboard />} />
        <Route path="/admin/dashboard/:tab/:slug" element={<AdminDashboard />} />
        <Route path="/WeddingAdmin" element={<AdminDashboard />} />
      </Routes>
      {!isAdmin && <Footer />}
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  )
}
