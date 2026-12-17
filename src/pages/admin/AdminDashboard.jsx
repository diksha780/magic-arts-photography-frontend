import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FiMail, FiUsers, FiCamera, FiStar, FiImage, FiFolder, FiArrowRight } from 'react-icons/fi'
import AdminLayout from './AdminLayout'
import axios from 'axios'

export default function AdminDashboard() {
  const [stats, setStats] = useState({ inquiries: 0, clientAlbums: 0, portfolioPhotos: 0, glimpses: 0 })
  useEffect(() => { axios.get('/api/admin/stats').then(r => setStats(r.data)).catch(() => {}) }, [])

  const STAT_CARDS = [
    { label: 'Total Inquiries',    value: stats.inquiries,       icon: <FiMail size={22} />,   color: '#C69EF0', link: '/admin/inquiries' },
    { label: 'Client Albums',      value: stats.clientAlbums,    icon: <FiUsers size={22} />,  color: '#f0b9c8', link: '/admin/client-albums' },
    { label: 'Portfolio Photos',   value: stats.portfolioPhotos, icon: <FiCamera size={22} />, color: '#b9d8f0', link: '/admin/portfolio' },
    { label: 'Homepage Glimpses',  value: stats.glimpses,        icon: <FiImage size={22} />,  color: '#b9f0c8', link: '/admin/glimpses' },
  ]

  const QUICK_LINKS = [
    { label: 'Upload Hero Banner Images',    icon: <FiImage size={20} />,   to: '/admin/hero-banner',   desc: 'Add or edit sliding homepage banner photos' },
    { label: 'Manage Portfolio Categories', icon: <FiFolder size={20} />,  to: '/admin/portfolio',     desc: 'Create categories, subcategories, upload photos' },
    { label: 'Create Client Album',          icon: <FiUsers size={20} />,   to: '/admin/client-albums', desc: 'Private password-protected client galleries' },
    { label: 'View New Inquiries',           icon: <FiMail size={20} />,    to: '/admin/inquiries',     desc: 'Booking requests from clients' },
    { label: 'Manage Testimonials',          icon: <FiStar size={20} />,    to: '/admin/testimonials',  desc: 'Add or edit client reviews shown on homepage' },
  ]

  return (
    <AdminLayout title="Dashboard">
      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '18px', marginBottom: '36px' }}>
        {STAT_CARDS.map(card => (
          <Link key={card.label} to={card.link} style={{ textDecoration: 'none' }}>
            <div style={{ background: '#fff', borderRadius: '16px', padding: '24px 20px', border: '1.5px solid var(--border)', transition: 'all 0.3s', display: 'flex', alignItems: 'center', gap: '16px' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = 'var(--shadow)' }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none' }}>
              <div style={{ width: '50px', height: '50px', borderRadius: '14px', background: card.color + '28', display: 'flex', alignItems: 'center', justifyContent: 'center', color: card.color, flexShrink: 0 }}>
                {card.icon}
              </div>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '30px', fontWeight: 700, color: 'var(--heading)', lineHeight: 1 }}>{card.value}</div>
                <div style={{ fontSize: '12px', color: 'var(--subtext)', marginTop: '4px' }}>{card.label}</div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '22px', marginBottom: '18px', color: 'var(--heading)' }}>Quick Actions</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '14px' }}>
        {QUICK_LINKS.map(link => (
          <Link key={link.to} to={link.to} style={{ textDecoration: 'none' }}>
            <div style={{ background: '#fff', borderRadius: '14px', padding: '22px 18px', border: '1.5px solid var(--border)', display: 'flex', gap: '14px', alignItems: 'flex-start', transition: 'all 0.3s' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--btn-bg)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'none' }}>
              <div style={{ color: 'var(--btn-bg)', marginTop: '2px', flexShrink: 0 }}>{link.icon}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--heading)', marginBottom: '4px' }}>{link.label}</div>
                <div style={{ fontSize: '12px', color: 'var(--subtext)', lineHeight: 1.5 }}>{link.desc}</div>
              </div>
              <FiArrowRight size={16} color="var(--subtext)" style={{ marginTop: '3px', flexShrink: 0, opacity: 0.5 }} />
            </div>
          </Link>
        ))}
      </div>
    </AdminLayout>
  )
}
