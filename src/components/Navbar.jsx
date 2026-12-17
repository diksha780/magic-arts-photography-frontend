import { useState, useEffect } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { FiMenu, FiX } from 'react-icons/fi'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const isHeroPage = location.pathname === '/'

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => setMenuOpen(false), [location])

  const isTransparent = !scrolled && isHeroPage
  const linkColor = isTransparent ? '#ffffff' : 'var(--heading)'

  const navStyle = {
    position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
    transition: 'all 0.4s ease',
    background: scrolled ? 'rgba(247,245,241,0.97)' : isHeroPage ? 'transparent' : 'rgba(247,245,241,0.97)',
    backdropFilter: scrolled ? 'blur(14px)' : 'none',
    borderBottom: scrolled ? '1px solid rgba(16,15,23,0.07)' : '1px solid transparent',
    boxShadow: scrolled ? '0 2px 24px rgba(16,15,23,0.06)' : 'none',
  }

  const links = [
    { to: '/', label: 'Home' },
    { to: '/portfolio', label: 'Portfolio' },
    { to: '/about', label: 'About Us' },
    { to: '/contact', label: 'Contact' },
    { to: '/client-area', label: 'Client Area' },
  ]

  return (
    <nav style={navStyle}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '18px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {/* Logo */}
        <Link to="/" style={{ textDecoration: 'none' }}>
          <div style={{ lineHeight: 1 }}>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '26px', fontWeight: 700, color: linkColor, letterSpacing: '0.04em', transition: 'color 0.4s', display: 'block' }}>
              Magic Arts
            </span>
            <span style={{ fontFamily: 'var(--font-body)', fontSize: '10px', letterSpacing: '0.3em', textTransform: 'uppercase', color: isTransparent ? 'rgba(255,255,255,0.65)' : 'var(--subtext)', transition: 'color 0.4s', display: 'block', marginTop: '2px' }}>
              Photography
            </span>
          </div>
        </Link>

        {/* Desktop Links */}
        <div style={{ display: 'flex', gap: '36px', alignItems: 'center' }} className="ma-desktop-nav">
          {links.map(link => (
            <NavLink key={link.to} to={link.to} end={link.to === '/'}
              style={({ isActive }) => ({
                fontFamily: 'var(--font-body)', fontSize: '14px', fontWeight: 500,
                letterSpacing: '0.04em', color: isActive ? 'var(--btn-bg)' : linkColor,
                textDecoration: 'none', transition: 'color 0.3s',
                borderBottom: isActive ? '1.5px solid var(--btn-bg)' : '1.5px solid transparent',
                paddingBottom: '2px',
              })}>
              {link.label}
            </NavLink>
          ))}
          {/* <Link to="/admin/login" style={{
            fontFamily: 'var(--font-body)', fontSize: '13px', fontWeight: 500,
            padding: '8px 20px', borderRadius: '50px',
            border: `1.5px solid ${isTransparent ? 'rgba(255,255,255,0.55)' : 'var(--heading)'}`,
            color: linkColor, transition: 'all 0.3s', textDecoration: 'none',
          }}
            onMouseEnter={e => { e.currentTarget.style.background = 'var(--btn-bg)'; e.currentTarget.style.borderColor = 'var(--btn-bg)'; e.currentTarget.style.color = 'var(--heading)' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = isTransparent ? 'rgba(255,255,255,0.55)' : 'var(--heading)'; e.currentTarget.style.color = linkColor }}
          >
            Admin
          </Link> */}
        </div>

        {/* Hamburger */}
        <button onClick={() => setMenuOpen(!menuOpen)} className="ma-hamburger"
          style={{ display: 'none', background: 'none', border: 'none', cursor: 'pointer', padding: '4px', color: linkColor }}
          aria-label="Toggle menu">
          {menuOpen
            ? <FiX size={24} color={linkColor} />
            : <FiMenu size={24} color={linkColor} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div style={{
          background: 'rgba(247,245,241,0.99)', backdropFilter: 'blur(16px)',
          borderTop: '1px solid var(--border)', padding: '20px 24px 32px',
          display: 'flex', flexDirection: 'column', gap: '0',
        }}>
          {links.map(link => (
            <NavLink key={link.to} to={link.to} end={link.to === '/'}
              style={({ isActive }) => ({
                fontFamily: 'var(--font-body)', fontSize: '17px', fontWeight: 500,
                color: isActive ? 'var(--btn-bg)' : 'var(--heading)', textDecoration: 'none',
                padding: '14px 0', borderBottom: '1px solid var(--border)',
              })}>
              {link.label}
            </NavLink>
          ))}
          {/* <Link to="/admin/login" style={{ fontFamily: 'var(--font-body)', fontSize: '15px', color: 'var(--subtext)', paddingTop: '14px', textDecoration: 'none' }}>
            Admin Panel
          </Link> */}
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .ma-desktop-nav { display: none !important; }
          .ma-hamburger { display: block !important; }
        }
      `}</style>
    </nav>
  )
}
