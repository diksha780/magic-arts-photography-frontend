import { useEffect, useRef, useState } from 'react'
import { useInView } from 'react-intersection-observer'
import {
  FiCamera, FiAward, FiGlobe, FiHeart, FiStar, FiCheck,
  FiMapPin, FiCalendar, FiUsers, FiTrendingUp, FiArrowRight,
  FiShield, FiZap, FiImage
} from 'react-icons/fi'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

/* ── Scroll-triggered fade-up hook ── */
function useFadeUp(delay = 0) {
  const { ref, inView } = useInView({ threshold: 0.15, triggerOnce: true })
  const style = {
    opacity: inView ? 1 : 0,
    transform: inView ? 'translateY(0)' : 'translateY(36px)',
    transition: `opacity 0.75s ease ${delay}s, transform 0.75s ease ${delay}s`,
  }
  return { ref, style }
}

/* ── Stats counter ── */
function CountUp({ target, suffix = '' }) {
  const [count, setCount] = useState(0)
  const { ref, inView } = useInView({ threshold: 0.5, triggerOnce: true })
  useEffect(() => {
    if (!inView) return
    let start = 0
    const duration = 2000
    const step = Math.ceil(target / (duration / 16))
    const timer = setInterval(() => {
      start += step
      if (start >= target) { setCount(target); clearInterval(timer) }
      else setCount(start)
    }, 16)
    return () => clearInterval(timer)
  }, [inView, target])
  return <span ref={ref}>{count}{suffix}</span>
}

const SERVICES = [
  { icon: <FiHeart size={18} />,    label: 'Wedding' },
  { icon: <FiCamera size={18} />,   label: 'Pre-Wedding' },
  { icon: <FiStar size={18} />,     label: 'Engagement' },
  { icon: <FiUsers size={18} />,    label: 'Reception' },
  { icon: <FiImage size={18} />,    label: 'Baby Shower' },
  { icon: <FiHeart size={18} />,    label: 'Birthday' },
  { icon: <FiCamera size={18} />,   label: 'Maternity' },
  { icon: <FiUsers size={18} />,    label: 'Family' },
  { icon: <FiGlobe size={18} />,    label: 'Destination' },
  { icon: <FiTrendingUp size={18} />, label: 'Commercial' },
  { icon: <FiImage size={18} />,    label: 'Fashion' },
  { icon: <FiZap size={18} />,      label: 'Product & Brand' },
  { icon: <FiCamera size={18} />,   label: 'Portrait' },
]

const WHY_US = [
  { icon: <FiCalendar size={22} color="var(--btn-bg)" />, title: '30+ Years Experience', desc: 'Trusted since 1995 — not a new studio, a proven legacy.' },
  { icon: <FiGlobe size={22} color="var(--btn-bg)" />,    title: 'International Exposure', desc: 'Active in Jalandhar, India & Surrey, Canada.' },
  { icon: <FiAward size={22} color="var(--btn-bg)" />,    title: 'Award-Winning Work', desc: 'Recognized for excellence across multiple genres.' },
  { icon: <FiShield size={22} color="var(--btn-bg)" />,   title: 'Private & Secure', desc: 'Your photos delivered via password-protected client gallery.' },
  { icon: <FiHeart size={22} color="var(--btn-bg)" />,    title: 'Candid & Natural', desc: 'We capture real emotions — not posed performances.' },
  { icon: <FiZap size={22} color="var(--btn-bg)" />,      title: 'Fast Delivery', desc: 'Edited gallery delivered on time, every time.' },
]

/* ── Stacked photo collage ── */
const COLLAGE_PHOTOS = [
  'https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=400&h=500&fit=crop&q=80',
  'https://images.unsplash.com/photo-1519741497674-611481863552?w=400&h=500&fit=crop&q=80',
  'https://images.unsplash.com/photo-1606800052052-a08af7148866?w=400&h=500&fit=crop&q=80',
]

export default function About() {
  const hero   = useFadeUp(0)
  const intro  = useFadeUp(0.1)
  const stats  = useFadeUp(0)
  const intl   = useFadeUp(0.1)
  const svcRef = useFadeUp(0.1)
  const whyRef = useFadeUp(0.1)
  const ctaRef = useFadeUp(0.1)

  return (
    <div style={{ background: 'var(--bg)', overflowX: 'hidden' }}>
      <Navbar />

      {/* ══════════════════════════════════════
          HERO — Dark, Logo centred
      ══════════════════════════════════════ */}
      <section style={{ background: 'var(--heading)', paddingTop: '130px', paddingBottom: '80px', position: 'relative', overflow: 'hidden' }}>
        {/* Subtle radial glow */}
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: '600px', height: '600px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(198,158,240,0.08) 0%, transparent 70%)', pointerEvents: 'none' }} />

        <div className="container" style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <div ref={hero.ref} style={hero.style}>
            {/* Logo */}
            <div style={{ marginBottom: '20px' , marginTop: "-60px"}}>
              <img src="/logo.png" alt="Magic Arts Photography" style={{ height: '280px', width: 'auto', margin: '0 auto', filter: 'brightness(1.05)' }} />
            </div>

            <span style={{ fontFamily: 'var(--font-body)', fontSize: '11px', letterSpacing: '0.38em', textTransform: 'uppercase', color: 'var(--btn-bg)', display: 'block', marginBottom: '16px' }}>
              Est. 1995 · Jalandhar, India · Surrey, Canada
            </span>

            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(38px, 6vw, 72px)', color: '#fff', fontWeight: 600, lineHeight: 1.1, maxWidth: '780px', margin: '0 auto 20px' }}>
              30 Years of Capturing<br />Life's Most Beautiful Moments
            </h1>

            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '17px', maxWidth: '540px', margin: '0 auto 36px', fontWeight: 300, lineHeight: 1.85 }}>
              From Jalandhar to Surrey — Magic Arts Photography by <strong style={{ color: 'rgba(255,255,255,0.8)', fontWeight: 500 }}>Dimple Babbar</strong> brings a world-class lens to your most precious memories.
            </p>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/contact" className="btn-primary" style={{ fontSize: '15px', padding: '14px 32px' }}>Book a Shoot</Link>
              <Link to="/portfolio" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(8px)', color: '#fff', padding: '14px 32px', borderRadius: '50px', fontSize: '14px', fontWeight: 500, border: '1.5px solid rgba(255,255,255,0.2)', textDecoration: 'none', transition: 'all 0.3s' }}>
                View Portfolio
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          STATS BAR
      ══════════════════════════════════════ */}
      <section style={{ background: 'var(--btn-bg)', padding: '0' }}>
        <div className="container">
          <div ref={stats.ref} style={{ ...stats.style, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', textAlign: 'center', padding: '0' }} className="stats-grid">
            {[
              { value: 30, suffix: '+', label: 'Years Active' },
              { value: 500, suffix: '+', label: 'Stories Told' },
              { value: 2, suffix: '', label: 'Countries' },
              { value: 10000, suffix: '+', label: 'Photos Delivered' },
            ].map((s, i) => (
              <div key={i} style={{ padding: '28px 16px', borderRight: i < 3 ? '1px solid rgba(16,15,23,0.12)' : 'none' }}>
                <div style={{ fontFamily: 'serif', fontSize: 'clamp(30px, 4vw, 46px)', fontWeight: 600, color: 'var(--heading)', lineHeight: 1 }}>
                  <CountUp target={s.value} suffix={s.suffix} />
                </div>
                <div style={{ fontFamily: 'var(--font-body)', fontSize: '11px', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'rgba(16,15,23,0.6)', marginTop: '6px' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <style>{`
  @media (max-width: 600px) {
    .stats-grid {
      grid-template-columns: repeat(2, 1fr) !important;
    }
    .stats-grid > div {
      border-right: none !important;
      border-bottom: 1px solid rgba(16,15,23,0.12);
    }
    
    .stats-grid > div:nth-child(1) {
      border-right: none !important;
    }
    .stats-grid > div:nth-child(3),
    .stats-grid > div:nth-child(4) {
      border-bottom: none;
    }
  }
`}</style>

      {/* ══════════════════════════════════════
          MEET THE PHOTOGRAPHER — Photo + Content
      ══════════════════════════════════════ */}
      <section className="section-padding" style={{ background: '#fff' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '64px', alignItems: 'center' }}>

            {/* Stacked Photo Collage */}
            <div ref={intro.ref} style={{ ...intro.style, position: 'relative', height: '480px', maxWidth: '420px' }}>
              {/* Back card */}
              <div style={{ position: 'absolute', top: '30px', left: '30px', right: '-10px', bottom: '-10px', borderRadius: '18px', overflow: 'hidden', boxShadow: '0 8px 40px rgba(16,15,23,0.14)', transform: 'rotate(4deg)' }}>
                <img src={COLLAGE_PHOTOS[2]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              {/* Middle card */}
              <div style={{ position: 'absolute', top: '15px', left: '15px', right: '-5px', bottom: '-5px', borderRadius: '18px', overflow: 'hidden', boxShadow: '0 8px 40px rgba(16,15,23,0.18)', transform: 'rotate(2deg)' }}>
                <img src={COLLAGE_PHOTOS[1]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              {/* Front — photographer's actual photo */}
              <div style={{ position: 'absolute', inset: 0, borderRadius: '18px', overflow: 'hidden', boxShadow: '0 16px 60px rgba(16,15,23,0.22)', border: '3px solid #fff' }}>
                <img src="/photographer.jpeg" alt="Dimple Babbar — Magic Arts Photography" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center' }} />
              </div>
              {/* Badge */}
              <div style={{ position: 'absolute', bottom: '-16px', right: '-16px', background: 'var(--btn-bg)', borderRadius: '14px', padding: '14px 18px', boxShadow: '0 8px 28px rgba(198,158,240,0.45)', zIndex: 10, border: '3px solid #fff' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: 700, color: 'var(--heading)', lineHeight: 1 }}>30+</div>
                <div style={{ fontSize: '10px', fontFamily: 'var(--font-body)', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--heading)', opacity: 0.7, marginTop: '3px' }}>Yrs Exp.</div>
              </div>
            </div>

            {/* Content */}
            <div>
              <span className="section-label">Meet the Photographer</span>
              <h2 className="section-title" style={{ marginBottom: '8px' }}>Dimple Babbar</h2>
              <p style={{ fontFamily: 'var(--font-display)', fontSize: '18px', color: 'var(--btn-bg)', marginBottom: '24px', fontStyle: 'italic' }}>
                Founder · Magic Arts Photography · Since 1995
              </p>

              {/* Quick facts — scannable */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '13px', marginBottom: '32px' }}>
                {[
                  { icon: <FiMapPin size={15} />, text: 'Based in Jalandhar, Punjab, India' },
                  { icon: <FiGlobe size={15} />, text: 'Also serves Surrey, British Columbia, Canada' },
                  { icon: <FiCalendar size={15} />, text: 'Practicing photography since 1995 — 30 years of craft' },
                  { icon: <FiCamera size={15} />, text: '13 photography genres — from weddings to product shoots' },
                  { icon: <FiAward size={15} />, text: 'Trusted by 500+ families, brands, and individuals' },
                ].map((item, i) => (
                  <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(198,158,240,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--btn-bg)', flexShrink: 0 }}>
                      {item.icon}
                    </div>
                    <span style={{ fontSize: '15px', color: 'var(--heading)', lineHeight: 1.6, paddingTop: '6px' }}>{item.text}</span>
                  </div>
                ))}
              </div>

              <blockquote style={{ borderLeft: '3px solid var(--btn-bg)', paddingLeft: '20px', margin: '0 0 28px', fontFamily: 'var(--font-display)', fontSize: '20px', fontStyle: 'italic', color: 'var(--heading)', lineHeight: 1.55 }}>
                "Photography is not just my profession — it is how I see the world and preserve it for others."
              </blockquote>

              <Link to="/contact" className="btn-primary" style={{ fontSize: '14px', padding: '13px 28px', gap: '8px' }}>
                Book Dimple Babbar <FiArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          INTERNATIONAL PRESENCE — High Trust Section
      ══════════════════════════════════════ */}
      <section className="section-padding" style={{ background: 'var(--heading)', overflow: 'hidden', position: 'relative' }}>
        <div style={{ position: 'absolute', top: 0, right: 0, width: '400px', height: '400px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(198,158,240,0.07), transparent 70%)', pointerEvents: 'none' }} />

        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div ref={intl.ref} style={intl.style}>
            <div style={{ textAlign: 'center', marginBottom: '52px' }}>
              <span className="section-label" style={{ color: 'var(--btn-bg)' }}>Global Reach</span>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(34px, 5vw, 58px)', color: '#fff', fontWeight: 600, lineHeight: 1.1, marginBottom: '16px' }}>
                India &amp; Canada — One Photographer
              </h2>
              <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '16px', maxWidth: '520px', margin: '0 auto', fontWeight: 300, lineHeight: 1.85 }}>
             International experience, local connection—crafted stories across continents.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
              {/* India Card */}
              <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '20px', padding: '36px 32px', border: '1.5px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(8px)', transition: 'all 0.3s' }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--btn-bg)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '24px' }}>
                  <img src="https://flagcdn.com/w40/in.png" alt="India" style={{ width: '40px', height: '28px', borderRadius: '4px', objectFit: 'cover' }} />
                  <div>
                    <div style={{ color: '#fff', fontSize: '20px', fontFamily: 'var(--font-display)', fontWeight: 600 }}>India</div>
                    <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '13px' }}>Jalandhar, Punjab</div>
                  </div>
                </div>
                {['Home studio & primary base', 'Serving Punjab & all of North India', 'Weddings, portraits, commercial shoots', 'Available for Pan-India destinations', '30 years of local trust & reputation'].map((pt, i) => (
                  <div key={i} style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                    <FiCheck size={14} color="var(--btn-bg)" style={{ marginTop: '4px', flexShrink: 0 }} />
                    <span style={{ color: 'rgba(255,255,255,0.65)', fontSize: '14px', lineHeight: 1.6 }}>{pt}</span>
                  </div>
                ))}
              </div>

              {/* Canada Card */}
              <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '20px', padding: '36px 32px', border: '1.5px solid rgba(198,158,240,0.35)', backdropFilter: 'blur(8px)', transition: 'all 0.3s', position: 'relative', overflow: 'hidden' }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--btn-bg)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(198,158,240,0.35)'}>
                {/* "International" badge */}
                <div style={{ position: 'absolute', top: '18px', right: '18px', background: 'var(--btn-bg)', borderRadius: '50px', padding: '4px 12px', fontSize: '10px', fontWeight: 700, letterSpacing: '0.12em', color: 'var(--heading)', textTransform: 'uppercase' }}>
                  International
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '24px' }}>
                  <img src="https://flagcdn.com/w40/ca.png" alt="Canada" style={{ width: '40px', height: '28px', borderRadius: '4px', objectFit: 'cover' }} />
                  <div>
                    <div style={{ color: '#fff', fontSize: '20px', fontFamily: 'var(--font-display)', fontWeight: 600 }}>Canada</div>
                    <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '13px' }}>Surrey, British Columbia</div>
                  </div>
                </div>
                {['Active photography presence in Surrey, BC', 'Serving Indian diaspora & Canadian clients', 'Weddings, family, & commercial shoots', 'Understands both Indian & Western aesthetics', 'Bridging cultures through photography'].map((pt, i) => (
                  <div key={i} style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                    <FiCheck size={14} color="var(--btn-bg)" style={{ marginTop: '4px', flexShrink: 0 }} />
                    <span style={{ color: 'rgba(255,255,255,0.65)', fontSize: '14px', lineHeight: 1.6 }}>{pt}</span>
                  </div>
                ))}
              </div>

              {/* Why It Matters card */}
              <div style={{ background: 'linear-gradient(135deg, rgba(198,158,240,0.15), rgba(198,158,240,0.05))', borderRadius: '20px', padding: '36px 32px', border: '1.5px solid rgba(198,158,240,0.2)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <FiGlobe size={36} color="var(--btn-bg)" style={{ marginBottom: '20px' }} />
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '26px', color: '#fff', marginBottom: '14px', lineHeight: 1.2 }}>
                  Why International Experience Matters
                </h3>
                {['Exposure to diverse styles & techniques', 'Understands NRI client expectations', 'World-class editing & delivery standards', 'Global portfolio = higher creative range'].map((pt, i) => (
                  <div key={i} style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                    <FiStar size={13} color="var(--btn-bg)" style={{ marginTop: '4px', flexShrink: 0 }} />
                    <span style={{ color: 'rgba(255,255,255,0.65)', fontSize: '14px', lineHeight: 1.6 }}>{pt}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          SERVICES — Icon Grid
      ══════════════════════════════════════ */}
      <section className="section-padding" style={{ background: 'var(--bg)' }}>
        <div className="container">
          <div ref={svcRef.ref} style={svcRef.style}>
            <div style={{ textAlign: 'center', marginBottom: '48px' }}>
           <div className="section-tag"><span className="section-label">What We Shoot</span></div>    
              <h2 className="section-title" style={{ textAlign: 'center' }}>13 Photography Services</h2>
              <p className="section-desc" style={{ textAlign: 'center', margin: '0 auto' }}>
                One studio. Every milestone. From intimate portraits to full-scale commercial campaigns.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '14px' }}>
              {SERVICES.map((svc, i) => (
                <Link key={i} to="/portfolio" style={{ textDecoration: 'none' }}>
                  <div style={{ background: '#fff', borderRadius: '14px', padding: '20px 16px', border: '1.5px solid var(--border)', textAlign: 'center', transition: 'all 0.3s', cursor: 'pointer' }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--btn-bg)'; e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 8px 28px rgba(198,158,240,0.2)' }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none' }}>
                    <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(198,158,240,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--btn-bg)', margin: '0 auto 12px' }}>
                      {svc.icon}
                    </div>
                    <div style={{ fontFamily: 'var(--font-body)', fontSize: '13px', fontWeight: 500, color: 'var(--heading)' }}>{svc.label}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          WHY CHOOSE US — Trust Builders
      ══════════════════════════════════════ */}
      <section className="section-padding" style={{ background: '#fff' }}>
        <div className="container">
          <div ref={whyRef.ref} style={whyRef.style}>
            <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <div className="section-tag"> <span className="section-label">Why Magic Arts</span></div> 
              <h2 className="section-title" style={{ textAlign: 'center' }}>Reasons Clients Choose Us</h2>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '20px' }}>
              {WHY_US.map((item, i) => (
                <div key={i} style={{ background: 'var(--bg)', borderRadius: '16px', padding: '28px 24px', border: '1.5px solid var(--border)', display: 'flex', gap: '16px', alignItems: 'flex-start', transition: 'all 0.3s' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--btn-bg)'; e.currentTarget.style.background = '#fff' }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--bg)' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(198,158,240,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    {item.icon}
                  </div>
                  <div>
                    <div style={{ fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: '15px', color: 'var(--heading)', marginBottom: '5px' }}>{item.title}</div>
                    <div style={{ fontSize: '13px', color: 'var(--subtext)', lineHeight: 1.65 }}>{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          TIMELINE — Since 1995
      ══════════════════════════════════════ */}
      <section className="section-padding" style={{ background: 'var(--bg)', borderTop: '1px solid var(--border)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
           <div className="section-tag"> <span className="section-label">Our Journey</span></div> 
            <h2 className="section-title" style={{ textAlign: 'center' }}>Three Decades of Excellence</h2>
          </div>

          {/* Desktop: horizontal timeline | Mobile: vertical timeline */}
<div className="timeline-grid">
  {[
    { year: '1995', title: 'Founded', desc: 'Magic Arts opens its doors in Jalandhar, Punjab.' },
    { year: '2000s', title: 'Expanded', desc: 'Grew to cover weddings, portraits & commercial shoots across Punjab.' },
    { year: '2010s', title: 'Evolved', desc: 'Added digital photography, brand shoots & fashion to the portfolio.' },
    { year: 'Today', title: 'International', desc: 'Now serving clients in India and Surrey, Canada with global standards.' },
  ].map((item, i) => (
    <div key={i} className="timeline-item">
      {/* Dot */}
      <div className="timeline-dot" />
      {/* Content */}
      <div style={{ paddingLeft: '20px', paddingTop: '2px' }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 700, color: 'var(--btn-bg)', marginBottom: '6px' }}>{item.year}</div>
        <div style={{ fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: '15px', color: 'var(--heading)', marginBottom: '6px' }}>{item.title}</div>
        <div style={{ fontSize: '13px', color: 'var(--subtext)', lineHeight: 1.65 }}>{item.desc}</div>
      </div>
    </div>
  ))}
</div>

<style>{`
  /* ── Desktop: horizontal timeline ── */
  .timeline-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 0;
    position: relative;
  }
  /* Horizontal line across all items */
  .timeline-grid::before {
    content: '';
    position: absolute;
    top: 20px;
    left: 20px;
    right: 0;
    height: 1px;
    background: var(--border);
    z-index: 0;
  }
  .timeline-item {
    position: relative;
    padding: 0 20px 28px 0;
    padding-top: 44px; /* space above for dot + line */
  }
  .timeline-dot {
    position: absolute;
    top: 14px;
    left: 0;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: var(--btn-bg);
    box-shadow: 0 0 0 4px rgba(198,158,240,0.2);
    z-index: 1;
  }

  /* ── Mobile: vertical timeline ── */
  @media (max-width: 768px) {
    .timeline-grid {
      grid-template-columns: 1fr;
      gap: 0;
    }
    .timeline-grid::before {
      top: 0;
      bottom: 0;
      left: 6px;
      right: auto;
      width: 1px;
      height: auto;
    }
    .timeline-item {
      padding: 0 0 32px 36px;
      padding-top: 0;
    }
    .timeline-dot {
      top: 2px;
      left: 0;
    }
  }
`}</style>
        </div>
      </section>

      {/* ══════════════════════════════════════
          CTA — Booking
      ══════════════════════════════════════ */}
      <section style={{ background: 'var(--heading)', padding: '96px 0', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', bottom: '-80px', left: '-80px', width: '360px', height: '360px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(198,158,240,0.1), transparent 70%)', pointerEvents: 'none' }} />
        <div className="container" style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <div ref={ctaRef.ref} style={ctaRef.style}>
            {/* Logo small */}
            <img src="/logo.png" alt="Magic Arts" style={{ height: '250px', margin: '0 auto 24px', opacity: 0.85 }} />
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(34px, 5vw, 60px)', color: '#fff', fontWeight: 600, lineHeight: 1.1, marginBottom: '20px' }}>
              Ready to Create Something<br />Unforgettable?
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '16px', maxWidth: '480px', margin: '0 auto 36px', fontWeight: 300, lineHeight: 1.85 }}>
              With 30 years of experience and an international eye — Dimple Babbar is ready to capture your story.
            </p>
            <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/contact" className="btn-primary" style={{ fontSize: '15px', padding: '15px 36px' }}>
                Book a Shoot <FiArrowRight size={15} />
              </Link>
              <Link to="/portfolio" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.75)', padding: '15px 32px', borderRadius: '50px', fontSize: '14px', fontWeight: 500, border: '1.5px solid rgba(255,255,255,0.15)', textDecoration: 'none', transition: 'all 0.3s' }}>
                View Portfolio
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
