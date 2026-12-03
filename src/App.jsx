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
import AdminLayout from './pages/AdminLayout'
import AdminEnquiries from './pages/admin/AdminEnquiries'
import AdminTestimonials from './pages/admin/AdminTestimonials'
import AdminWeddings from './pages/admin/AdminWeddings'
import AdminCoupleShots from './pages/admin/AdminCoupleShots'
import AdminWeddingFilms from './pages/admin/AdminWeddingFilms'
import AdminSettings from './pages/admin/AdminSettings'
import AdminDashboardHome from './pages/admin/AdminDashboardHome'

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
        <Route path="/admin/dashboard" element={<AdminLayout />}>
          <Route index element={<AdminDashboardHome />} />
          <Route path="enquiries" element={<AdminEnquiries />} />
          <Route path="testimonials" element={<AdminTestimonials />} />
          <Route path="weddings" element={<AdminWeddings />} />
          <Route path="weddings/:slug" element={<AdminWeddings />} />
          <Route path="couple-shoots" element={<AdminCoupleShots />} />
          <Route path="couple-shoots/:slug" element={<AdminCoupleShots />} />
          <Route path="wedding-films" element={<AdminWeddingFilms />} />
          <Route path="wedding-films/:slug" element={<AdminWeddingFilms />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>
        <Route path="/WeddingAdmin" element={<AdminLayout />} />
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
