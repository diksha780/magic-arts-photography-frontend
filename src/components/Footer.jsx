import { Link } from 'react-router-dom'
import { FiMapPin, FiPhone, FiMail, FiClock, FiInstagram, FiYoutube } from 'react-icons/fi'
import { FaFacebook, FaPinterest } from 'react-icons/fa'

import { FaThreads } from 'react-icons/fa6';

export default function Footer() {
  const year = new Date().getFullYear()

  const navLinks = [
    { label: 'Home', to: '/' },
    { label: 'Portfolio', to: '/portfolio' },
    { label: 'About Us', to: '/about' },
    { label: 'Client Area', to: '/client-area' },
    { label: 'Contact', to: '/contact' },
  ]

  const services = ['Wedding', 'Pre-Wedding', 'Engagement','Product & Brand', 'Baby Shower', 'Destination', ]

  const contactItems = [
    {
      icon: <FiMapPin size={15} />,
      text: 'WG 67, Islam Gunj, Islangunj, Islam Ganj, Jalandhar, Punjab 144001',
     href: 'https://maps.app.goo.gl/rUoZ8zrLdpeosqvE8',
    isExternal: true,
    },
{
  icon: <FiPhone size={18} />,
 
  text: (
    <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
      <img src="https://flagcdn.com/w20/in.png" alt="India" style={{ width: '18px', height: '13px', borderRadius: '2px', objectFit: 'cover' }} />
      <span>+91 98880 23648</span>
    </div>
  ),
  href: 'tel:+919888023648',
  isExternal: false,
},
{
  icon: <FiPhone size={18} />,
 
  text: (
    <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
      <img src="https://flagcdn.com/w20/ca.png" alt="India" style={{ width: '18px', height: '13px', borderRadius: '2px', objectFit: 'cover' }} />
      <span>+1 604 865 1303</span>
    </div>
  ),
  href: 'tel:+16048651303',
  isExternal: false,
},


    {
      icon: <FiMail size={15} />,
       text: 'dimplemgc@gmail.com',
    href: 'mailto:dimplemgc@gmail.com',
      isExternal: false,
    },
    {
      icon: <FiClock size={15} />,
      text: 'Mon – Sat: 10:00 AM – 7:00 PM',
      href: null,
      isExternal: false,
    },
  ]

  const socialLinks = [
    { icon: <FiInstagram size={17} />, label: 'Instagram', href: 'https://www.instagram.com/dimplemgc?igsh=MWFxcGwxaDhseHUybw==' },

    { icon: <FaThreads size={17} />, label: 'Threads', href: 'https://www.threads.com/@dimplemgc' },
    { icon: <FaFacebook size={17} />, label: 'Facebook', href: 'https://www.facebook.com/profile.php?id=100054257810108' },
    { icon: <FaPinterest size={17} />, label: 'Pinterest', href: 'https://pin.it/7ae0r1ovh' },
    
    { icon: <FiYoutube size={17} />, label: 'YouTube', href: 'https://youtube.com/@mrdimple680?si=8vXrvm71uP5e77q5' },
  ]

  const hoverEnter = (e) => e.currentTarget.style.background = 'var(--btn-bg)'
  const hoverLeave = (e) => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'
  const linkHoverEnter = (e) => e.currentTarget.style.color = 'var(--btn-bg)'
  const linkHoverLeave = (e) => e.currentTarget.style.color = 'var(--footer-links)'

  return (
    <footer style={{ background: 'var(--footer-bg)', color: 'var(--footer-text)', padding: '72px 0 0' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '48px', paddingBottom: '56px' }}>

          {/* Brand */}
          <div style={{ maxWidth: '300px' }}>
            <div style={{ marginBottom: '20px' }}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '32px', fontWeight: 700, color: '#fff', display: 'block' }}>Magic Arts</span>
              <span style={{ fontFamily: 'var(--font-body)', fontSize: '10px', letterSpacing: '0.3em', textTransform: 'uppercase', color: 'var(--footer-links)', opacity: 0.65, display: 'block', marginTop: '3px' }}>Photography Studio</span>
            </div>
            <p style={{ color: 'var(--footer-links)', fontSize: '14px', lineHeight: 1.85, fontWeight: 300 }}>
              We capture life's most precious moments with an artistic eye and a passion for storytelling. Every frame is a timeless memory.
            </p>
            <div style={{ display: 'flex', gap: '12px', marginTop: '28px' }}>
              {socialLinks.map(s => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}
                  style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--footer-links)', transition: 'all 0.3s', textDecoration: 'none' }}
                  onMouseEnter={hoverEnter} onMouseLeave={hoverLeave}>
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h4 style={{ color: '#fff', fontFamily: 'var(--font-body)', fontSize: '12px', letterSpacing: '0.2em', textTransform: 'uppercase', fontWeight: 600, marginBottom: '24px' }}>Navigation</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {navLinks.map(link => (
                <li key={link.to}>
                  <Link to={link.to}
                    style={{ color: 'var(--footer-links)', fontSize: '14px', fontWeight: 300, textDecoration: 'none', transition: 'color 0.3s' }}
                    onMouseEnter={linkHoverEnter} onMouseLeave={linkHoverLeave}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 style={{ color: '#fff', fontFamily: 'var(--font-body)', fontSize: '12px', letterSpacing: '0.2em', textTransform: 'uppercase', fontWeight: 600, marginBottom: '24px' }}>Services</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {services.map(s => (
                <li key={s}>
                  <Link to="/portfolio"
                    style={{ color: 'var(--footer-links)', fontSize: '14px', fontWeight: 300, textDecoration: 'none', transition: 'color 0.3s' }}
                    onMouseEnter={linkHoverEnter} onMouseLeave={linkHoverLeave}>
                    {s}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact — all links are clickable */}
          <div>
            <h4 style={{ color: '#fff', fontFamily: 'var(--font-body)', fontSize: '12px', letterSpacing: '0.2em', textTransform: 'uppercase', fontWeight: 600, marginBottom: '24px' }}>Contact</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {contactItems.map((item, i) => {
                const inner = (
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                    <span style={{ color: 'var(--btn-bg)', marginTop: '2px', flexShrink: 0 }}>{item.icon}</span>
                    <span style={{ color: 'var(--footer-links)', fontSize: '14px', fontWeight: 300, lineHeight: 1.65 }}>{item.text}</span>
                  </div>
                )
                if (!item.href) return <div key={i}>{inner}</div>
                return (
                  <a key={i} href={item.href}
                    target={item.isExternal ? '_blank' : undefined}
                    rel={item.isExternal ? 'noopener noreferrer' : undefined}
                    style={{ textDecoration: 'none', transition: 'opacity 0.3s' }}
                    onMouseEnter={e => e.currentTarget.style.opacity = '0.8'}
                    onMouseLeave={e => e.currentTarget.style.opacity = '1'}>
                    {inner}
                  </a>
                )
              })}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', padding: '24px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '13px', fontWeight: 300 }}>
            © {year} Magic Arts Photography. All rights reserved.
          </p>
          <div style={{ display: 'flex', gap: '24px' }}>
            {['Crafted with ♥ in Jalandhar, Punjab'].map(link => (
              <a key={link} href="#" style={{ color: 'rgba(255,255,255,0.35)', fontSize: '13px', fontWeight: 300, textDecoration: 'none', transition: 'color 0.3s' }}
                onMouseEnter={e => e.currentTarget.style.color = 'var(--footer-links)'}
                onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.35)'}>
                {link}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
