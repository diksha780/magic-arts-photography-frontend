import React from 'react';
import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useInView } from 'react-intersection-observer'
import { FiChevronLeft, FiChevronRight, FiArrowRight, FiCamera } from 'react-icons/fi'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import LazyImage from '../components/LazyImage'
import axios from 'axios';
import ReactCountryFlag from "react-country-flag";
import { FcGoogle } from 'react-icons/fc'

const DEFAULT_HERO_SLIDES = [
  { image: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=1920&q=80', quote: 'Every love story is beautiful, but yours is my favorite.', author: 'Magic Arts' },
  { image: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=1920&q=80', quote: 'In the blink of an eye, everything can change.', author: 'Magic Arts' },
  { image: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?w=1920&q=80', quote: 'Capturing moments that will last a lifetime.', author: 'Magic Arts' },
]

const STATS = [
  { number: '500+', label: 'Happy Clients' },
  { number: '30+', label: 'Years Experience' },
  { number: '10+', label: 'International Projects' },
  { number: '1200+', label: 'Events Covered' },
]


const MARQUEE_ITEMS = [
  { label: 'India', code: 'IN' },
  { label: 'Canada', code: 'CA' },
  { label: 'Global Work' },
  { label: 'Premium Shoots' },
];

const SERVICES_SCROLL = [
  { name: 'Product & Brand', image: 'https://images.unsplash.com/photo-1587836374828-4dbafa94cf0e?w=400&h=600&fit=crop&q=80' },
  { name: 'Wedding', image: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=400&h=600&fit=crop&q=80' },
  { name: 'Pre-Wedding', image: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=400&h=600&fit=crop&q=80' },
  { name: 'Engagement', image: 'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?w=400&h=600&fit=crop&q=80' },
 { name: 'Reception', image: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=400&h=600&fit=crop&q=80' },
  { name: 'Destination', image: 'https://images.unsplash.com/photo-1530789253388-582c481c54b0?w=400&h=600&fit=crop&q=80' },
  { name: 'Baby Shower', image: 'https://images.unsplash.com/photo-1491013516836-7db643ee125a?w=400&h=600&fit=crop&q=80' },
  { name: 'Birthday', image: 'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?w=400&h=600&fit=crop&q=80' },
 
  { name: 'Fashion', image: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=400&h=600&fit=crop&q=80' },
  { name: 'Portrait', image: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=400&h=600&fit=crop&q=80' },
  { name: 'Commercial', image: 'https://images.unsplash.com/photo-1542038784456-1ea8e935640e?w=400&h=600&fit=crop&q=80' },
  { name: 'Family', image: 'https://images.unsplash.com/photo-1609220136736-443140cffec6?w=400&h=600&fit=crop&q=80' },
 
]


// https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?w=400&h=600&fit=crop&q=80 " perfume"

// https://images.unsplash.com/photo-1615634260167-c8cdede054de?w=400&h=600&fit=crop&q=80 " perfume"

//https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=600&fit=crop&q=80 " shoes"

//https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?w=400&h=600&fit=crop&q=80 "watch"

//https://images.unsplash.com/photo-1587836374828-4dbafa94cf0e?w=400&h=600&fit=crop&q=80  "watch"  **

//https://images.unsplash.com/photo-1609081219090-a6d81d3085bf?w=400&h=600&fit=crop&q=80 "headset" ***

// Google links (Magic Arts)
const GOOGLE_PROFILE_URL = 'https://www.google.com/maps/place/Magic+Arts/@31.3281338,75.5706707,522m/data=!3m1!1e3!4m16!1m9!3m8!1s0x391a5bba0587720b:0x642baa446344a490!2sMagic+Arts!8m2!3d31.3278674!4d75.57118!9m1!1b1!16s%2Fg%2F11v6_8pf_2!3m5!1s0x391a5bba0587720b:0x642baa446344a490!8m2!3d31.3278674!4d75.57118!16s%2Fg%2F11v6_8pf_2?hl=en'
const GOOGLE_WRITE_REVIEW_URL = 'https://search.google.com/local/writereview?placeid=ChIJC3KHBbpbGjkRkKREY0SqK2Q'

const DEFAULT_TESTIMONIALS = [
  { name: 'Priya & Rohit', category: 'Wedding', text: 'Magic Arts captured our wedding day beyond our imagination. Every photo tells a story. We are absolutely in love with our wedding album!', rating: 5, avatar: 'P' },
  { name: 'Sneha Sharma', category: 'Pre-Wedding', text: 'The pre-wedding shoot was a dreamy experience. The team made us feel so comfortable and the photos turned out absolutely stunning!', rating: 5, avatar: 'S' },
  { name: 'Ananya & Karan', category: 'Engagement', text: 'We didn\'t know photography could feel so natural. Every shot felt genuine and the final collection exceeded all expectations.', rating: 5, avatar: 'A' },
]

// Glimpse card with scroll-triggered fade-up animation
function GlimpseCard({ img, index }) {
  const { ref, inView } = useInView({ threshold: 0.12, triggerOnce: true })
  return (
    <div ref={ref} style={{
      breakInside: 'avoid', marginBottom: '16px',
      borderRadius: 'var(--radius)', overflow: 'hidden',
      opacity: inView ? 1 : 0,
      transform: inView ? 'translateY(0)' : 'translateY(40px)',
      transition: `opacity 0.75s ease ${index * 0.07}s, transform 0.75s ease ${index * 0.07}s`,
    }} className="glimpse-card">
      <LazyImage src={img.imageUrl} alt={img.altText || 'Magic Arts Photography'}
        style={{ aspectRatio: index % 4 === 0 ? '4/5' : index % 3 === 0 ? '1/1' : '3/4' }} />
    </div>
  )
}

export default function Home() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [slides, setSlides] = useState(DEFAULT_HERO_SLIDES)
  const [glimpses, setGlimpses] = useState([])
  const [testimonials, setTestimonials] = useState(DEFAULT_TESTIMONIALS)
  const [statsVisible, setStatsVisible] = useState(false)
  const statsRef = useRef()
  const slideInterval = useRef()
  const serviceScrollRef = useRef()

  useEffect(() => {
    axios.get('/api/hero-banners').then(r => { if (r.data.length) setSlides(r.data) }).catch(() => {})
    axios.get('/api/glimpses').then(r => setGlimpses(r.data.slice(0, 12))).catch(() => {})
    axios.get('/api/testimonials').then(r => { if (r.data.length) setTestimonials(r.data) }).catch(() => {})
  }, [])

  // Auto-slide hero
  useEffect(() => {
    slideInterval.current = setInterval(() => setCurrentSlide(p => (p + 1) % slides.length), 5000)
    return () => clearInterval(slideInterval.current)
  }, [slides.length])

  // Stats animation
  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) setStatsVisible(true) }, { threshold: 0.3 })
    if (statsRef.current) observer.observe(statsRef.current)
    return () => observer.disconnect()
  }, [])

  const goToSlide = (i) => { clearInterval(slideInterval.current); setCurrentSlide(i) }

  const scrollServices = (dir) => {
    if (serviceScrollRef.current) {
      serviceScrollRef.current.scrollBy({ left: dir === 'left' ? -340 : 340, behavior: 'smooth' })
    }
  }

  return (
    <div style={{ background: 'var(--bg)', overflowX: 'hidden' }}>
      <Navbar />

      {/* ═══ HERO BANNER ═══ */}
      <section style={{ position: 'relative', height: '100vh', overflow: 'hidden', minHeight: '600px' }}>
        {slides.map((slide, i) => (
          <div key={i} style={{ position: 'absolute', inset: 0, transition: 'opacity 1.4s ease', opacity: i === currentSlide ? 1 : 0, zIndex: i === currentSlide ? 1 : 0 }}>
            <img src={slide.image || slide.imageUrl} alt={slide.quote || 'Hero'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0.52) 100%)' }} />
          </div>
        ))}

        <div style={{ position: 'absolute', inset: 0, zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 24px', textAlign: 'center' }}>
          <span style={{ fontFamily: 'var(--font-body)', fontSize: '11px', letterSpacing: '0.45em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.65)', marginBottom: '22px', display: 'block' }}>
            Magic Arts Photography
          </span>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(32px, 7vw, 78px)', fontWeight: 600, color: '#fff', lineHeight: 1.1, maxWidth: '900px', textShadow: '0 2px 24px rgba(0,0,0,0.25)' }}>
            {slides[currentSlide]?.quote || slides[currentSlide]?.text || ''}
          </h1>
          {slides[currentSlide]?.author && (
            <p style={{ color: 'rgba(255,255,255,0.6)', fontFamily: 'var(--font-display)', fontSize: '18px', marginTop: '20px', fontStyle: 'italic' }}>
              — {slides[currentSlide].author}
            </p>
          )}
          <div style={{ display: 'flex', gap: '16px', marginTop: '44px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <Link to="/portfolio" className="btn-primary">View Our Work</Link>
            <Link to="/contact" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.14)', backdropFilter: 'blur(8px)', color: '#fff', padding: '14px 32px', borderRadius: '50px', fontSize: '14px', fontWeight: 500, letterSpacing: '0.05em', border: '1.5px solid rgba(255,255,255,0.38)', transition: 'all 0.3s', textDecoration: 'none' }}>
              Book a Shoot
            </Link>
          </div>
        </div>

        {/* Slide dots */}
        <div style={{ position: 'absolute', bottom: '40px', left: '50%', transform: 'translateX(-50%)', zIndex: 10, display: 'flex', gap: '10px' }}>
          {slides.map((_, i) => (
            <button key={i} onClick={() => goToSlide(i)} style={{ width: i === currentSlide ? '32px' : '8px', height: '8px', borderRadius: '4px', border: 'none', background: i === currentSlide ? 'var(--btn-bg)' : 'rgba(255,255,255,0.45)', transition: 'all 0.4s', cursor: 'pointer' }} />
          ))}
        </div>

        {/* Scroll indicator */}
        <div style={{ position: 'absolute', bottom: '40px', right: '40px', zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
          <span style={{ color: 'rgba(255,255,255,0.45)', fontSize: '10px', letterSpacing: '0.25em', textTransform: 'uppercase', writingMode: 'vertical-rl' }}>Scroll</span>
          <div style={{ width: '1px', height: '56px', background: 'linear-gradient(to bottom, rgba(255,255,255,0.45), transparent)' }} />
        </div>
      </section>

      {/* ═══ STATS ═══ */}
      <section ref={statsRef} style={{ background: '#fff', padding: '72px 0', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '32px', textAlign: 'center' }}>
            {STATS.map((stat, i) => (
              <div key={stat.label} style={{ opacity: statsVisible ? 1 : 0, transform: statsVisible ? 'translateY(0)' : 'translateY(24px)', transition: `all 0.65s ease ${i * 0.12}s` }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(38px, 5vw, 60px)', fontWeight: 700, color: 'var(--heading)', lineHeight: 1 }}>{stat.number}</div>
                <div style={{ fontFamily: 'var(--font-body)', fontSize: '12px', letterSpacing: '0.22em', textTransform: 'uppercase', color: 'var(--subtext)', marginTop: '10px', fontWeight: 500 }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

    

       {/* ═══ SERVICES — HORIZONTAL SCROLL ═══ */}
      <section className="section-padding" style={{ background: '#fff', overflow: 'hidden' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '48px', flexWrap: 'wrap', gap: '20px' }}>
            <div >
              <span className="section-label">What We Do </span>
              <h2 className="section-title" style={{ maxWidth: '560px'}}>
                We are passionate &amp;<br />creative photographers
              </h2>
            </div>
            {/* Prev / Next buttons */}
            <div style={{ display: 'flex', gap: '10px', flexShrink: 0 }}>
              <button onClick={() => scrollServices('left')} aria-label="Scroll left"
                style={{ width: '48px', height: '48px', borderRadius: '50%', border: '1.5px solid var(--border)', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.3s' }}
                onMouseEnter={e => { e.currentTarget.style.background = 'var(--btn-bg)'; e.currentTarget.style.borderColor = 'var(--btn-bg)' }}
                onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.borderColor = 'var(--border)' }}>
                <FiChevronLeft size={20} color="var(--heading)" />
              </button>
              <button onClick={() => scrollServices('right')} aria-label="Scroll right"
                style={{ width: '48px', height: '48px', borderRadius: '50%', border: '1.5px solid var(--border)', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.3s' }}
                onMouseEnter={e => { e.currentTarget.style.background = 'var(--btn-bg)'; e.currentTarget.style.borderColor = 'var(--btn-bg)' }}
                onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.borderColor = 'var(--border)' }}>
                <FiChevronRight size={20} color="var(--heading)" />
              </button>
            </div>
          </div>

          {/* Scrollable row */}
          <div ref={serviceScrollRef} style={{ display: 'flex', gap: '18px', overflowX: 'auto', scrollbarWidth: 'none', msOverflowStyle: 'none', paddingBottom: '8px', cursor: 'grab' }}
            className="services-scroll">
            {SERVICES_SCROLL.map((service) => (
              <Link key={service.name} to="/portfolio"
                style={{ textDecoration: 'none', flexShrink: 0 }}>
                <div style={{ width: 'clamp(220px, 22vw, 300px)', position: 'relative', borderRadius: 'var(--radius)', overflow: 'hidden' }}
                  className="service-card">
                  <div style={{ aspectRatio: '300/453', position: 'relative', overflow: 'hidden' }}>
                    <img src={service.image} alt={service.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.65s cubic-bezier(0.4,0,0.2,1)' }}
                      className="service-img" />
                    {/* Blur overlay on lower portion */}
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.22) 50%, rgba(0,0,0,0.04) 100%)' }} />
                    {/* Service name */}
                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '24px 20px' }}>
                      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: 600, color: '#fff', margin: 0, letterSpacing: '0.02em' }}>{service.name}</h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px', color: 'rgba(255,255,255,0.65)', fontSize: '12px', fontFamily: 'var(--font-body)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                        View Gallery <FiArrowRight size={12} />
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ GLIMPSES OF OUR ART ═══ */}
      <section className="section-padding">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '56px' }}>
              <div className="section-tag">
        <span className="section-label">Featured Work</span>
      </div>
            
            <h2 className="section-title" style={{ textAlign: 'center' }}>Glimpses of Our Art</h2>
            <p className="section-desc" style={{ margin: '0 auto', textAlign: 'center' }}>
              Stories told through our lens.
            </p>
          </div>

        {glimpses.length > 0 ? (
  <>
    {/* Desktop: 3-column masonry | Mobile: 2-column Instagram grid */}
    <div className="glimpse-desktop">
      <div style={{ columns: '3 270px', columnGap: '16px' }}>
        {glimpses.map((img, i) => <GlimpseCard key={img._id || i} img={img} index={i} />)}
      </div>
    </div>
    <div className="glimpse-mobile">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
        {glimpses.map((img, i) => (
          <div key={img._id || i} style={{
            borderRadius: '8px', overflow: 'hidden',
            opacity: 1, aspectRatio: '1/1',
          }}>
            <img
              src={img.imageUrl}
              alt={img.altText || 'Magic Arts'}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              loading="lazy"
            />
          </div>
        ))}
      </div>
    </div>
  </>
) : (
  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: '16px' }}>
    {[...Array(6)].map((_, i) => <div key={i} className="skeleton" style={{ aspectRatio: '4/5', borderRadius: 'var(--radius)' }} />)}
  </div>
)}

          <div style={{ textAlign: 'center', marginTop: '52px' }}>
            <Link to="/portfolio" className="btn-primary" style={{ fontSize: '15px', padding: '15px 36px' }}>
              Explore All Categories <FiArrowRight size={16} style={{ marginLeft: '4px' }} />
            </Link>
          </div>
        </div>
      </section>

        {/* ═══ MARQUEE ═══ */}
 <div style={{ background: 'var(--heading)', padding: '18px 0', overflow: 'hidden', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
  <div style={{ display: 'flex', gap: '0', animation: 'marquee 15s linear infinite', whiteSpace: 'nowrap', width: 'max-content' }}>
    {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i, arr) => (
  <React.Fragment key={i}>
    
    {/* ITEM */}
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '16px',
        padding: '0 32px',
        fontFamily: 'var(--font-body)',
        fontSize: '65px',
        letterSpacing: '0.18em',
        textTransform: 'uppercase',
        color: 'rgba(255,255,255,0.55)',
        fontWeight: 400
      }}
    >
      {item.code && (
        <ReactCountryFlag
          countryCode={item.code}
          svg
          style={{
            width: '50px',
            height: '50px',
            borderRadius: '6px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
          }}
        />
      )}

      {item.label}
    </span>

    {/* DOT BETWEEN ITEMS */}
    {i !== arr.length - 1 && (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 12px',
        }}
      >
        <span
          style={{
            width: '10px',
            height: '10px',
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.5)',
          }}
        />
      </span>
    )}
    
  </React.Fragment>
))}

    

    
 

{/*         style={{
  display: 'inline-flex',
  alignItems: 'center',
  gap: '14px',
  padding: '12px 28px',
  margin: '0 12px',
  fontFamily: 'var(--font-body)',
  fontSize: '20px',
  letterSpacing: '0.15em',
  textTransform: 'uppercase',
  color: '#fff',
  fontWeight: 500,

  // 🔥 Glass effect
  background: 'rgba(255,255,255,0.08)',
  backdropFilter: 'blur(10px)',
  border: '1px solid rgba(255,255,255,0.12)',
  borderRadius: '50px',
}}*/ }
    
  </div>

  <style>{`@keyframes marquee { 0%{transform:translateX(0)} 100%{transform:translateX(-50%)} }`}</style>
</div>


     

      {/* ═══ TESTIMONIALS ═══ */}
      <section className="section-padding magic-reviews-section" aria-labelledby="magic-reviews-title">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '56px' }}>
            <div className="section-tag"><span className="section-label">Happy Clients</span></div>
            <h2 id="magic-reviews-title" className="section-title" style={{ textAlign: 'center' }}>What Our Clients Say</h2>
          </div>
          <div className="magic-reviews-layout">
            <aside className="magic-reviews-outlet" aria-label="Magic Arts on Google Maps">
              <div className="magic-reviews-business">
                <img src="/google_logo.png" alt="Magic Arts" className="magic-reviews-logo" loading="lazy" />
                <div>
                  <h3>Magic Arts</h3>
                  <a className="magic-reviews-google" href={GOOGLE_PROFILE_URL} target="_blank" rel="noopener noreferrer">
                    <FcGoogle size={22} aria-hidden="true" /> Find us on Google
                  </a>
                </div>
              </div>
              <a className="magic-reviews-write" href={GOOGLE_WRITE_REVIEW_URL} target="_blank" rel="noopener noreferrer" aria-label="Write a review for Magic Arts on Google (opens in a new tab)">
                Write a review
              </a>
              <p className="magic-reviews-note">Share your experience on Google.</p>
            </aside>
            <div className="magic-reviews-content">
              <p className="magic-reviews-source">Client testimonials</p>
              <div className="magic-reviews-cards" role="region" aria-label="Client testimonials" tabIndex={0}>
                {testimonials.map((t, i) => (
                  <article key={i} className="magic-review-card">
                    <div className="magic-review-header">
                      <div className={`magic-review-avatar magic-review-avatar-${i % 4}`} aria-hidden="true">
                        {t.avatar || t.name?.[0] || 'C'}
                      </div>
                      <div className="magic-review-person">
                        <h3 title={t.name}>{t.name}</h3>
                        <p>{t.category}</p>
                      </div>
                    </div>
                    <div className="magic-review-stars" aria-label={`${t.rating || 5} out of 5 stars`}>
                      <span aria-hidden="true">{'★'.repeat(t.rating || 5)}</span>
                    </div>
                    <p className="magic-review-text">{t.text}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ BOOKING CTA ═══ */}
      <section style={{ background: 'var(--heading)', padding: '96px 0' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <span style={{ fontFamily: 'var(--font-body)', fontSize: '11px', letterSpacing: '0.35em', textTransform: 'uppercase', color: 'var(--btn-bg)', display: 'block', marginBottom: '20px' }}>Begin Your Story</span>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(34px, 6vw, 66px)', fontWeight: 600, color: '#fff', lineHeight: 1.1, marginBottom: '24px' }}>
            Let's Create Something<br />Unforgettable Together
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '16px', maxWidth: '540px', margin: '0 auto 40px', fontWeight: 300, lineHeight: 1.85 }}>
            Book your shoot with Magic Arts and receive a personalized photography experience tailored just for you — crafted with care, creativity, and an artist's heart.
          </p>
          <Link to="/contact" className="btn-primary" style={{ fontSize: '15px', padding: '16px 40px' }}>
            Book Your Shoot Today
          </Link>
        </div>
      </section>

      <Footer />

      <style>{`
        .services-scroll::-webkit-scrollbar { display: none; }
        .service-card:hover .service-img { transform: scale(1.06); }
        .glimpse-card:hover img { transform: scale(1.04); transition: transform 0.6s ease; }
        .glimpse-card img { transition: transform 0.6s ease; }

         
  .glimpse-desktop { display: block; }
  .glimpse-mobile  { display: none;  }


        @media (max-width: 768px) {
          .services-scroll { padding-bottom: 16px; }
            .glimpse-desktop { display: none;  }
    .glimpse-mobile  { display: block; }
        }

       
          
      `}</style>
    </div>
  )
}