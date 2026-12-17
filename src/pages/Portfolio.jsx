import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import LazyImage from '../components/LazyImage'
import axios from 'axios'

const DEFAULT_CATEGORIES = [
  { _id: '1', name: 'Wedding', slug: 'wedding', description: 'Timeless celebrations of love, captured with emotion and artistry.', coverImage: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=800&q=80', photoCount: 0 },
  { _id: '2', name: 'Pre-Wedding', slug: 'pre-wedding', description: 'Romantic stories told before the forever begins.', coverImage: 'https://images.unsplash.com/photo-1529636557041-7a2ae01e0fce?w=800&q=80', photoCount: 0 },
  { _id: '3', name: 'Engagement', slug: 'engagement', description: 'The joyful beginning of a beautiful journey together.', coverImage: 'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?w=800&q=80', photoCount: 0 },
  { _id: '4', name: 'Reception', slug: 'reception', description: 'Grand celebrations filled with dancing, laughter and memories.', coverImage: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=800&q=80', photoCount: 0 },
  { _id: '5', name: 'Baby Shower', slug: 'baby-shower', description: 'Tender moments welcoming new life into the world.', coverImage: 'https://images.unsplash.com/photo-1544668828-5c8b10b4c0e2?w=800&q=80', photoCount: 0 },
  { _id: '6', name: 'Birthday', slug: 'birthday', description: 'Vibrant milestones worthy of celebration and memory.', coverImage: 'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?w=800&q=80', photoCount: 0 },
  { _id: '7', name: 'Maternity', slug: 'maternity', description: 'The radiant beauty of motherhood, eternally preserved.', coverImage: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800&q=80', photoCount: 0 },
  { _id: '8', name: 'Destination', slug: 'destination', description: 'Love stories told across beautiful landscapes worldwide.', coverImage: 'https://images.unsplash.com/photo-1530789253388-582c481c54b0?w=800&q=80', photoCount: 0 },
]

export default function Portfolio() {
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    axios.get('/api/portfolio/categories')
      .then(r => { if (r.data.length) setCategories(r.data) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <div style={{ background: 'var(--bg)' }}>
      <Navbar />

      {/* Page Header */}
      <div style={{ background: 'var(--heading)', paddingTop: '140px', paddingBottom: '80px', textAlign: 'center' }}>
        <div className="container">
          <span className="section-label" style={{ color: 'var(--btn-bg)' }}>Our Work</span>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(40px, 7vw, 80px)', color: '#fff', fontWeight: 600, marginTop: '8px' }}>
            Portfolio
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '16px', maxWidth: '500px', margin: '16px auto 0', fontWeight: 300, lineHeight: 1.8 }}>
            Explore our curated collections across every celebration of life.
          </p>
        </div>
      </div>

      {/* Categories Grid */}
      <section className="section-padding">
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '28px' }}>
            {categories.map((cat) => (
              <CategoryCard key={cat._id} category={cat} />
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}

function CategoryCard({ category }) {
  const [hovered, setHovered] = useState(false)

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ position: 'relative', borderRadius: 'var(--radius)', overflow: 'hidden', boxShadow: hovered ? 'var(--shadow-hover)' : 'var(--shadow)', transition: 'box-shadow 0.4s' }}
    >
      {/* Cover Image */}
      <div style={{ aspectRatio: '4/3', overflow: 'hidden', position: 'relative' }}>
        <LazyImage
          src={category.coverImage}
          alt={category.name}
          style={{
            width: '100%', height: '100%',
            transform: hovered ? 'scale(1.06)' : 'scale(1)',
            transition: 'transform 0.7s cubic-bezier(0.4,0,0.2,1)',
          }}
        />
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to top, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.1) 60%)',
        }} />
      </div>

      {/* Content Overlay */}
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '28px 24px' }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '28px', color: '#fff', fontWeight: 600, marginBottom: '8px' }}>{category.name}</h3>
        <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '14px', lineHeight: 1.6, fontWeight: 300, marginBottom: '20px' }}>
          {category.description}
        </p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {category.photoCount > 0 && (
            <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px', fontWeight: 300 }}>
              {category.photoCount} photos
            </span>
          )}
          <Link to={`/portfolio/${category.slug}`} style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            background: 'var(--btn-bg)', color: 'var(--heading)',
            padding: '10px 22px', borderRadius: '50px',
            fontSize: '13px', fontWeight: 500, letterSpacing: '0.05em',
            textDecoration: 'none', transition: 'all 0.3s',
            transform: hovered ? 'translateY(0)' : 'translateY(4px)',
            opacity: hovered ? 1 : 0.9,
          }}>
            View Gallery →
          </Link>
        </div>
      </div>
    </div>
  )
}
