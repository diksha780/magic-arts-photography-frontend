import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { FiGrid, FiImage, FiStar, FiFolder, FiUsers, FiMail, FiLogOut, FiMenu, FiX, FiCamera } from 'react-icons/fi'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

const NAV_ITEMS = [
  { to: '/admin',               label: 'Dashboard',     icon: <FiGrid size={18} />,   end: true },
  { to: '/admin/hero-banner',   label: 'Hero Banner',   icon: <FiImage size={18} /> },
  { to: '/admin/glimpses',      label: 'Glimpses',      icon: <FiCamera size={18} /> },
  { to: '/admin/portfolio',     label: 'Portfolio',     icon: <FiFolder size={18} /> },
  { to: '/admin/client-albums', label: 'Client Albums', icon: <FiUsers size={18} /> },
  { to: '/admin/inquiries',     label: 'Inquiries',     icon: <FiMail size={18} /> },
  { to: '/admin/testimonials',  label: 'Testimonials',  icon: <FiStar size={18} /> },
]

export default function AdminLayout({ children, title }) {
  const { admin, logout } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = () => { logout(); toast.success('Logged out.'); navigate('/admin/login') }
  const closeSidebar = () => setSidebarOpen(false)

  const Sidebar = () => (
    <aside style={{ width: '260px', background: 'var(--heading)', display: 'flex', flexDirection: 'column', height: '100%', overflowY: 'auto' }}>
      {/* Logo */}
      <div style={{ padding: '28px 24px 22px', borderBottom: '1px solid rgba(255,255,255,0.07)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '24px', fontWeight: 700, color: '#fff' }}>Magic Arts</div>
          <div style={{ fontSize: '10px', letterSpacing: '0.28em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.36)', marginTop: '3px' }}>Admin Panel</div>
        </div>
        {/* Close on mobile */}
        <button onClick={closeSidebar} className="admin-close-btn"
          style={{ display: 'none', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.6)', padding: '4px' }}>
          <FiX size={22} />
        </button>
      </div>

      {/* Nav */}
      <nav style={{ padding: '16px 12px', flex: 1 }}>
        {NAV_ITEMS.map(item => (
          <NavLink key={item.to} to={item.to} end={item.end} onClick={closeSidebar}
            style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: '12px',
              padding: '11px 14px', borderRadius: '10px', marginBottom: '3px',
              textDecoration: 'none', transition: 'all 0.25s',
              background: isActive ? 'var(--btn-bg)' : 'transparent',
              color: isActive ? 'var(--heading)' : 'rgba(255,255,255,0.65)',
              fontWeight: isActive ? 600 : 400, fontSize: '14px',
              fontFamily: 'var(--font-body)',
            })}>
            {item.icon}
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div style={{ padding: '18px 22px', borderTop: '1px solid rgba(255,255,255,0.07)' }}>
        <div style={{ marginBottom: '12px' }}>
          <div style={{ fontSize: '13px', color: '#fff', fontWeight: 500 }}>{admin?.name || 'Admin'}</div>
          <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.36)', marginTop: '2px' }}>{admin?.email}</div>
        </div>
        <button onClick={handleLogout} style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.13)', background: 'transparent', color: 'rgba(255,255,255,0.55)', fontSize: '13px', cursor: 'pointer', fontFamily: 'var(--font-body)', transition: 'all 0.3s', display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = '#fff' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,0.55)' }}>
          <FiLogOut size={15} /> Sign Out
        </button>
      </div>
    </aside>
  )

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'var(--font-body)' }}>
      {/* Desktop Sidebar */}
      <div className="admin-sidebar-desktop" style={{ position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 200, width: '260px' }}>
        <Sidebar />
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div className="admin-overlay"
          onClick={closeSidebar}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', zIndex: 199, display: 'none' }} />
      )}

      {/* Mobile Drawer */}
      <div className="admin-sidebar-mobile"
        style={{ position: 'fixed', top: 0, left: sidebarOpen ? 0 : '-260px', bottom: 0, zIndex: 200, width: '260px', transition: 'left 0.3s ease', display: 'none' }}>
        <Sidebar />
      </div>

      {/* Main Content */}
      <main style={{ flex: 1, minHeight: '100vh', background: '#EEEBE5' }} className="admin-main">
        {/* Top bar */}
        <div style={{ background: '#fff', borderBottom: '1px solid var(--border)', padding: '18px 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 100 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            {/* Hamburger — mobile only */}
            <button onClick={() => setSidebarOpen(true)} className="admin-hamburger"
              style={{ display: 'none', background: 'none', border: 'none', cursor: 'pointer', padding: '4px', color: 'var(--heading)' }}>
              <FiMenu size={22} />
            </button>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(20px, 3vw, 28px)', color: 'var(--heading)', margin: 0 }}>{title}</h1>
          </div>
          <div style={{ background: 'var(--bg)', borderRadius: '50px', padding: '7px 16px', fontSize: '13px', color: 'var(--subtext)', whiteSpace: 'nowrap' }}>
            {admin?.name || 'Admin'}
          </div>
        </div>

        <div style={{ padding: 'clamp(16px, 3vw, 36px)' }}>
          {children}
        </div>
      </main>

      <style>{`
        @media (max-width: 900px) {
          .admin-sidebar-desktop { display: none !important; }
          .admin-main { margin-left: 0 !important; }
          .admin-hamburger { display: block !important; }
          .admin-sidebar-mobile { display: block !important; }
          .admin-overlay { display: block !important; }
          .admin-close-btn { display: block !important; }
        }
        @media (min-width: 901px) {
          .admin-main { margin-left: 260px; }
        }
      `}</style>
    </div>
  )
}
