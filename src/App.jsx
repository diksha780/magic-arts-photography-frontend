import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import ScrollToTopButton from './components/ScrollToTopButton'
import ScrollToTop from './components/ScrollToTop';

// Public Pages
import Home from './pages/Home'
import Portfolio from './pages/Portfolio'
import PortfolioCategory from './pages/PortfolioCategory'
import About from './pages/About'
import Contact from './pages/Contact'
import ClientArea from './pages/ClientArea'
import ClientAlbum from './pages/ClientAlbum'

// Admin Pages
import AdminLogin from './pages/admin/AdminLogin'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminHeroBanner from './pages/admin/AdminHeroBanner'
import AdminGlimpses from './pages/admin/AdminGlimpses'
import AdminPortfolio from './pages/admin/AdminPortfolio'
import AdminClientAlbums from './pages/admin/AdminClientAlbums'
import AdminInquiries from './pages/admin/AdminInquiries'
import AdminTestimonials from './pages/admin/AdminTestimonials'

function ProtectedRoute({ children }) {
  const { admin, loading } = useAuth()
  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontFamily: 'var(--font-display)', fontSize: '24px' }}>
      Loading…
    </div>
  )
  return admin ? children : <Navigate to="/admin/login" />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        {/* z-index 999999 ensures toasts always appear above any modal/overlay */}
        <ScrollToTop /> 
        <Toaster
          position="top-right"
         containerStyle={{ zIndex: 2147483647, pointerEvents: 'none' }}
          toastOptions={{
            style: { fontFamily: 'var(--font-body)', fontSize: '14px', borderRadius: '10px', boxShadow: '0 8px 24px rgba(0,0,0,0.12)' },
            success: { iconTheme: { primary: '#C69EF0', secondary: '#fff' } },
          }}
        />
        {/* Scroll-to-top button shown on all pages */}
        <ScrollToTopButton />

        <Routes>
          {/* Public */}
          <Route path="/" element={<Home />} />
          <Route path="/portfolio" element={<Portfolio />} />
          <Route path="/portfolio/:slug" element={<PortfolioCategory />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/client-area" element={<ClientArea />} />
          <Route path="/client-area/:albumId" element={<ClientAlbum />} />

          {/* Admin */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/hero-banner" element={<ProtectedRoute><AdminHeroBanner /></ProtectedRoute>} />
          <Route path="/admin/glimpses" element={<ProtectedRoute><AdminGlimpses /></ProtectedRoute>} />
          <Route path="/admin/portfolio" element={<ProtectedRoute><AdminPortfolio /></ProtectedRoute>} />
          <Route path="/admin/client-albums" element={<ProtectedRoute><AdminClientAlbums /></ProtectedRoute>} />
          <Route path="/admin/inquiries" element={<ProtectedRoute><AdminInquiries /></ProtectedRoute>} />
          <Route path="/admin/testimonials" element={<ProtectedRoute><AdminTestimonials /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
