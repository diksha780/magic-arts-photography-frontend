import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import LazyImage from '../components/LazyImage'
import Pagination from '../components/Pagination'
import Lightbox from 'yet-another-react-lightbox'
import Download from 'yet-another-react-lightbox/plugins/download'
import Zoom from 'yet-another-react-lightbox/plugins/zoom'
import 'yet-another-react-lightbox/styles.css'
import axios from 'axios'

const PHOTOS_PER_PAGE = 24

export default function PortfolioCategory() {
  const { slug } = useParams()
  const [category, setCategory] = useState(null)
  const [subcategories, setSubcategories] = useState([])
  const [photos, setPhotos] = useState([])
  const [activeSubcat, setActiveSubcat] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [lightboxIndex, setLightboxIndex] = useState(-1)

  useEffect(() => {
    axios.get(`/api/portfolio/categories/${slug}`)
      .then(r => {
        setCategory(r.data.category)
        setSubcategories(r.data.subcategories || [])
      })
      .catch(() => {})
    fetchPhotos(1, 'all')
  }, [slug])

  const fetchPhotos = (page, subcat) => {
    setLoading(true)
    const params = { page, limit: PHOTOS_PER_PAGE }
    if (subcat !== 'all') params.subcategoryId = subcat
    axios.get(`/api/portfolio/categories/${slug}/photos`, { params })
      .then(r => {
        setPhotos(r.data.photos || [])
        setTotalPages(r.data.totalPages || 1)
        setCurrentPage(page)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  const handleSubcatChange = (id) => {
    setActiveSubcat(id)
    fetchPhotos(1, id)
  }

  const handlePageChange = (page) => {
    fetchPhotos(page, activeSubcat)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // yet-another-react-lightbox expects slides array: [{ src, alt }]
  const slides = photos.map(p => ({
    src: p.displayUrl || p.imageUrl,
    alt: p.refNumber || 'Magic Arts Photo',
    download: p.downloadUrl || p.displayUrl || p.imageUrl,
  }))

  return (
    <div style={{ background: 'var(--bg)' }}>
      <Navbar />

      {/* Cover Header */}
      <div style={{ position: 'relative', height: '50vh', minHeight: '350px', overflow: 'hidden' }}>
        {category?.coverImage && (
          <img src={category.coverImage} alt={category.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        )}
        {!category?.coverImage && (
          <div style={{ width: '100%', height: '100%', background: 'var(--heading)' }} />
        )}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(0,0,0,0.3), rgba(0,0,0,0.65))' }} />
        <div style={{
          position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', textAlign: 'center',
          padding: '0 24px', paddingTop: '80px',
        }}>
          <nav style={{ marginBottom: '16px', fontSize: '13px' }}>
            <Link to="/" style={{ color: 'rgba(255,255,255,0.6)', textDecoration: 'none' }}>Home</Link>
            <span style={{ color: 'rgba(255,255,255,0.4)', margin: '0 8px' }}>/</span>
            <Link to="/portfolio" style={{ color: 'rgba(255,255,255,0.6)', textDecoration: 'none' }}>Portfolio</Link>
            <span style={{ color: 'rgba(255,255,255,0.4)', margin: '0 8px' }}>/</span>
            <span style={{ color: '#fff' }}>{category?.name}</span>
          </nav>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(36px, 7vw, 72px)', color: '#fff', fontWeight: 600 }}>
            {category?.name || slug}
          </h1>
          {category?.description && (
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '16px', maxWidth: '500px', marginTop: '12px', fontWeight: 300 }}>
              {category.description}
            </p>
          )}
        </div>
      </div>

      {/* Subcategory Filter Tabs */}
      {subcategories.length > 0 && (
        <div style={{ background: '#fff', borderBottom: '1px solid var(--border)', position: 'sticky', top: '70px', zIndex: 100 }}>
          <div className="container" style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
            <div style={{ display: 'flex', minWidth: 'max-content' }}>
              <SubcatTab label="All Photos" active={activeSubcat === 'all'} onClick={() => handleSubcatChange('all')} />
              {subcategories.map(s => (
                <SubcatTab key={s._id} label={s.name} active={activeSubcat === s._id} onClick={() => handleSubcatChange(s._id)} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Photos Grid */}
      <section className="section-padding">
        <div className="container">
          {loading ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' }}>
              {[...Array(12)].map((_, i) => (
                <div key={i} className="skeleton" style={{ aspectRatio: '4/3', borderRadius: 'var(--radius-sm)' }} />
              ))}
            </div>
          ) : photos.length > 0 ? (
            <>
              {/* Desktop: large grid */}
  <div className="portfolio-grid-desktop" style={{ columns: '3 270px', columnGap: '12px' }}>
  {photos.map((photo, i) => {
    const aspectRatios = ['4/3', '3/4', '1/1', '4/5', '4/3', '3/4']
    const ar = aspectRatios[i % aspectRatios.length]
    return (
      <div key={photo._id || i} style={{
        breakInside: 'avoid',
        marginBottom: '12px',
        borderRadius: 'var(--radius-sm)',
        overflow: 'hidden',
        cursor: 'zoom-in',
        background: '#111',
        position: 'relative',
      }}
        onClick={() => setLightboxIndex(i)}
        onMouseEnter={e => e.currentTarget.querySelector('img').style.transform = 'scale(1.04)'}
        onMouseLeave={e => e.currentTarget.querySelector('img').style.transform = 'scale(1)'}
      >
        <img
          src={photo.displayUrl || photo.imageUrl}
          alt={photo.refNumber || 'Portfolio'}
          loading="lazy"
          style={{
            width: '100%',
            display: 'block',
            objectFit: 'cover',
            transition: 'transform 0.5s ease',
            aspectRatio: ar,
          }}
        />
        {photo.refNumber && (
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '6px 10px', background: 'linear-gradient(transparent, rgba(0,0,0,0.5))' }}>
            <span style={{ color: 'rgba(255,255,255,0.65)', fontSize: '11px', fontFamily: 'var(--font-body)', letterSpacing: '0.05em' }}>{photo.refNumber}</span>
          </div>
        )}
      </div>
    )
  })}
</div>

    {/* Mobile: 2-col Instagram grid */}
    <div className="portfolio-grid-mobile" style={{ display: 'none', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
      {photos.map((photo, i) => (
        <div key={photo._id || i} onClick={() => setLightboxIndex(i)}
          style={{ aspectRatio: '1/1', borderRadius: '4px', overflow: 'hidden', cursor: 'zoom-in', background: '#111' }}>
          <img src={photo.displayUrl || photo.imageUrl} alt={photo.altText || 'Portfolio'}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            loading="lazy" />
        </div>
      ))}
    </div>
            </>
            
          ) : (
            <div style={{ textAlign: 'center', padding: '80px 0' }}>
              <p style={{ color: 'var(--subtext)', fontSize: '18px' }}>Photos coming soon.</p>
            </div>
          )}

          <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={handlePageChange} />
        </div>
      </section>

      {/* yet-another-react-lightbox */}
      <Lightbox
        open={lightboxIndex >= 0}
        close={() => setLightboxIndex(-1)}
        index={lightboxIndex}
        slides={slides}
        plugins={[Download, Zoom]}
        styles={{
          container: { backgroundColor: 'rgba(255,255,255,0.98)' },
          root: { '--yarl__color_backdrop': 'rgba(255,255,255,0.98)' },
        }}
        render={{
          iconPrev: () => <span style={{ fontSize: '28px', color: 'var(--heading)' }}>‹</span>,
          iconNext: () => <span style={{ fontSize: '28px', color: 'var(--heading)' }}>›</span>,
          iconClose: () => <span style={{ fontSize: '22px', color: 'var(--heading)' }}>✕</span>,
        }}
      />

      {/* Reference numbers below lightbox */}
      {lightboxIndex >= 0 && photos[lightboxIndex] && (
        <div style={{
          position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 9999,
          textAlign: 'center', padding: '10px',
          background: 'rgba(255,255,255,0.95)',
          borderTop: '1px solid var(--border)',
          fontFamily: 'var(--font-body)', fontSize: '13px', color: 'var(--subtext)',
          letterSpacing: '0.1em',
        }}>
          Reference: {photos[lightboxIndex].refNumber}
        </div>
      )}

      <Footer />

       <style>{`
         @media (max-width: 768px) {
    .portfolio-grid-desktop { display: none  !important; }
    .portfolio-grid-mobile  { display: grid  !important; }
  }


       
          
      `}</style>
    </div>
  )
}

function SubcatTab({ label, active, onClick }) {
  return (
    <button onClick={onClick} style={{
      padding: '16px 24px', border: 'none', background: 'none',
      fontFamily: 'var(--font-body)', fontSize: '14px',
      fontWeight: active ? 600 : 400,
      color: active ? 'var(--heading)' : 'var(--subtext)',
      borderBottom: active ? '2px solid var(--btn-bg)' : '2px solid transparent',
      cursor: 'pointer', transition: 'all 0.3s', whiteSpace: 'nowrap',
    }}>
      {label}
    </button>
  )
}

function PhotoCard({ photo, index, onOpen }) {
  const [hovered, setHovered] = useState(false)
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onOpen}
      style={{ position: 'relative', borderRadius: 'var(--radius-sm)', overflow: 'hidden', cursor: 'pointer' }}
    >
      <LazyImage src={photo.displayUrl || photo.imageUrl} alt={photo.refNumber || 'Photo'} style={{ aspectRatio: '4/3' }} />
      {hovered && (
        <div style={{
          position: 'absolute', inset: 0,
          background: 'rgba(16,15,23,0.35)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'all 0.3s',
        }}>
          <span style={{ fontSize: '28px' }}>🔍</span>
        </div>
      )}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        padding: '8px 12px',
        background: 'linear-gradient(transparent, rgba(0,0,0,0.5))',
      }}>
        <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '11px', fontFamily: 'var(--font-body)', letterSpacing: '0.05em' }}>
          {photo.refNumber}
        </span>
      </div>

  
    </div>
  )
}
