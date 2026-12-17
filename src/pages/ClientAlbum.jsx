import { useState, useEffect } from 'react'
// import { createPortal } from 'react-dom';
import { useParams, Link, useNavigate } from 'react-router-dom'
import { FiHeart, FiDownload, FiShare2, FiLink, FiX, FiChevronLeft, FiChevronRight, FiStar } from 'react-icons/fi'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import LazyImage from '../components/LazyImage'
import Pagination from '../components/Pagination'
// import Lightbox from 'yet-another-react-lightbox'
// import Download from 'yet-another-react-lightbox/plugins/download'
// import Zoom from 'yet-another-react-lightbox/plugins/zoom'
// import 'yet-another-react-lightbox/styles.css'
import axios from 'axios'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

const PHOTOS_PER_PAGE = 20

// ── Google review popup settings ──
const GOOGLE_WRITE_REVIEW_URL = 'https://search.google.com/local/writereview?placeid=ChIJC3KHBbpbGjkRkKREY0SqK2Q'
const REVIEW_POPUP_DELAY_MS = 6000            // popup appears 6 seconds after photos show
const REVIEW_SNOOZE_DAYS = 7                  // "Maybe later" hides it for 7 days
const REVIEW_SUGGESTIONS = [
  'Excellent work! The photos turned out beautiful. Highly recommended.',
  'Great experience with Magic Arts. Professional team and amazing photos.',
  'Loved every photo. Thank you Magic Arts for capturing our moments so well!',
]

// const SHARE_PLATFORMS = [
//   { id: 'whatsapp',  label: 'WhatsApp',  url: (u) => `https://wa.me/?text=${encodeURIComponent(u)}` },
//   { id: 'facebook',  label: 'Facebook',  url: (u) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(u)}` },
//   { id: 'twitter',   label: 'Twitter',   url: (u) => `https://twitter.com/intent/tweet?url=${encodeURIComponent(u)}` },
//   { id: 'pinterest', label: 'Pinterest', url: (u) => `https://pinterest.com/pin/create/button/?url=${encodeURIComponent(u)}&media=${encodeURIComponent(u)}` },
//   { id: 'email',     label: 'Email',     url: (u) => `mailto:?subject=Photo from Magic Arts&body=${encodeURIComponent(u)}` },
// ]

// const PLATFORMS = [
//   {
//     label: 'WhatsApp', color: '#25D366',
//     href: `https://wa.me/?text=${encodeURIComponent('Check out this photo: ' + shareUrl)}`,
//     icon: <svg width="22" height="22" viewBox="0 0 32 32" fill="none"><path d="M16 2C8.268 2 2 8.268 2 16c0 2.44.638 4.731 1.757 6.72L2 30l7.52-1.724A13.93 13.93 0 0016 30c7.732 0 14-6.268 14-14S23.732 2 16 2z" fill="currentColor"/><path d="M22.003 19.3c-.32-.16-1.89-.933-2.183-1.04-.293-.107-.506-.16-.72.16-.213.32-.826 1.04-.013 1.253-.107.32-.32.107-.64-.053-.32-.16-1.35-.498-2.57-1.587-.95-.847-1.59-1.893-1.777-2.213-.187-.32-.02-.493.14-.653.144-.143.32-.373.48-.56.16-.187.213-.32.32-.533.107-.213.053-.4-.027-.56-.08-.16-.72-1.733-.986-2.373-.26-.627-.52-.54-.72-.55l-.613-.01a1.18 1.18 0 00-.853.4c-.293.32-1.12 1.093-1.12 2.667 0 1.573 1.147 3.093 1.307 3.307.16.213 2.253 3.44 5.46 4.827.763.33 1.36.527 1.823.673.767.24 1.466.207 2.02.127.616-.093 1.893-.773 2.16-1.52.267-.747.267-1.387.187-1.52-.08-.133-.293-.213-.613-.373z" fill="#fff"/></svg>,
//   },
//   {
//     label: 'Facebook', color: '#1877F2',
//     href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
//     icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.413c0-3.025 1.791-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.97h-1.513c-1.491 0-1.956.93-1.956 1.886v2.265h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z"/></svg>,
//   },
//   {
//     label: 'Twitter', color: '#000000',
//     href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}`,
//     icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>,
//   },
//   {
//     label: 'Telegram', color: '#2AABEE',
//     href: `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}`,
//     icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>,
//   },
//   {
//     label: 'Pinterest', color: '#E60023',
//     href: `https://pinterest.com/pin/create/button/?url=${encodeURIComponent(shareUrl)}&media=${encodeURIComponent(shareUrl)}`,
//     icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.373 0 0 5.373 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 01.083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.632-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0z"/></svg>,
//   },
//   {
//     label: 'Instagram', color: '#E1306C',
//     href: '#',
//     icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>,
//     onClick: (e) => {
//       e.preventDefault()
//       navigator.clipboard.writeText(shareUrl)
//       toast.success('Link copied! Paste it on Instagram.', { duration: 6000 })
//     }
//   },
//   {
//     label: 'Email', color: '#555555',
//     href: `mailto:?subject=Photo from Magic Arts&body=${encodeURIComponent('Check out: ' + shareUrl)}`,
//     icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>,
//   },
// ]

export default function ClientAlbum() {
  const { albumId } = useParams()
  const navigate = useNavigate()
  const [album, setAlbum]         = useState(null)
  const [events, setEvents]       = useState([])
  const [photos, setPhotos]       = useState([])
  const [activeEvent, setActiveEvent] = useState('general')
  const [generalPhotoCount, setGeneralPhotoCount] = useState(0)
  const [likedPhotos, setLikedPhotos] = useState([])
  const [showLiked, setShowLiked] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages]   = useState(1)
  const [loading, setLoading]     = useState(true)
  const [lightboxIndex, setLightboxIndex] = useState(-1)
  const [lightboxPhotos, setLightboxPhotos] = useState([])
  const [bannerVisible, setBannerVisible] = useState(false)
  const [showReviewPopup, setShowReviewPopup] = useState(false)

  const sessionData = JSON.parse(sessionStorage.getItem(`album_${albumId}`) || '{}')
const isClient    = sessionData.type === 'client'
const token       = sessionData.token
const isPublic    = sessionData.token === 'public'

  useEffect(() => {
    if (!token && !isPublic) return
   axios.get(`/api/client-albums/${albumId}`, { headers: isPublic ? {} : { 'Album-Token': token } })
      .then(r => { setAlbum(r.data.album); setEvents(r.data.events || []); setGeneralPhotoCount(r.data.generalPhotoCount || 0) })
      .catch(error => { if (error.response?.status === 401 || error.response?.status === 403) { sessionStorage.removeItem(`album_${albumId}`); toast.error('Album access changed. Please sign in again.'); navigate('/client-area') } else toast.error('Failed to load album.') })
    fetchPhotos(1, 'general')
    const saved = JSON.parse(localStorage.getItem(`liked_${albumId}`) || '[]')
    setLikedPhotos(saved)
    // Trigger banner animation
    setTimeout(() => setBannerVisible(true), 100)
  }, [albumId])

  // Show Google review popup a few seconds after photos appear
  useEffect(() => {
    if (loading || photos.length === 0) return
    const hideUntil = Number(localStorage.getItem('review_popup_hide_until') || 0)
    if (Date.now() < hideUntil) return
    const t = setTimeout(() => setShowReviewPopup(true), REVIEW_POPUP_DELAY_MS)
    return () => clearTimeout(t)
  }, [loading, photos.length])

  const closeReviewPopup = (days = REVIEW_SNOOZE_DAYS) => {
    localStorage.setItem('review_popup_hide_until', String(Date.now() + days * 24 * 60 * 60 * 1000))
    setShowReviewPopup(false)
  }

  const fetchPhotos = (page, event) => {
    setLoading(true)
    const params = { page, limit: PHOTOS_PER_PAGE }
    if (event !== 'all') params.eventId = event
    axios.get(`/api/client-albums/${albumId}/photos`, { params, headers: isPublic ? {} : { 'Album-Token': token } })
      .then(r => { setPhotos(r.data.photos || []); setTotalPages(r.data.totalPages || 1); setCurrentPage(page) })
      .catch(error => { if (error.response?.status === 401 || error.response?.status === 403) { sessionStorage.removeItem(`album_${albumId}`); toast.error('Album access changed. Please sign in again.'); navigate('/client-area') } })
      .finally(() => setLoading(false))
  }

  const handleEventChange = (id) => { setActiveEvent(id); setShowLiked(false); fetchPhotos(1, id) }

  const handleLike = (photoId) => {
    const updated = likedPhotos.includes(photoId) ? likedPhotos.filter(id => id !== photoId) : [...likedPhotos, photoId]
    setLikedPhotos(updated)
    localStorage.setItem(`liked_${albumId}`, JSON.stringify(updated))
  }

  const handleShare = (photo, platform) => {
    if (platform === 'copy') { navigator.clipboard.writeText((photo.displayUrl || photo.imageUrl)); toast.success('Link copied!'); return }
    const p = SHARE_PLATFORMS.find(x => x.id === platform)
    if (p) window.open(p.url((photo.displayUrl || photo.imageUrl)), '_blank')
  }

  const openLightbox = (list, i) => { setLightboxPhotos(list); setLightboxIndex(i) }

  const slides = lightboxPhotos.map(p => ({
    src: (p.displayUrl || p.imageUrl), alt: p.refNumber,
    download: isClient ? { url: (p.downloadUrl || p.displayUrl || p.imageUrl), filename: `${p.refNumber}.jpg` } : undefined,
  }))

 if (!token && !isPublic) {
  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
      <Navbar />
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '80vh', textAlign: 'center', padding: '24px' }}>
        <div style={{ fontSize: '64px', marginBottom: '24px' }}>🔒</div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '36px', marginBottom: '16px' }}>Access Required</h2>
        <p style={{ color: 'var(--subtext)', marginBottom: '24px' }}>Please go back and enter the album password.</p>
        <Link to="/client-area" className="btn-primary">← Back to Client Area</Link>
      </div>
    </div>
  )
}

  return (
    <div style={{ background: 'var(--bg)' }}>
      <Navbar />

      {/* ── Album Banner — starts BELOW navbar with marginTop ── */}
      {album && (
        <div style={{ position: 'relative', height: '60vh', minHeight: '440px', overflow: 'hidden', marginTop: '70px' }}>
          {album.coverImage
            ? <img src={album.coverImage} alt={album.clientName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            : <div style={{ width: '100%', height: '100%', background: 'var(--heading)' }} />
          }
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(0,0,0,0.15), rgba(0,0,0,0.62))' }} />

          {/* Animated text */}
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '0 24px' }}>
            <h1 style={{
              fontFamily: 'var(--font-display)', fontSize: 'clamp(36px, 7vw, 76px)', color: '#fff', fontWeight: 600,
              opacity: bannerVisible ? 1 : 0,
              transform: bannerVisible ? 'translateY(0)' : 'translateY(32px)',
              transition: 'opacity 0.9s ease 0.1s, transform 0.9s ease 0.1s',
            }}>
              {album.clientName}
            </h1>
            {album.eventDate && (
              <p style={{
                color: 'rgba(255,255,255,0.72)', fontFamily: 'var(--font-display)', fontSize: 'clamp(16px, 3vw, 22px)', marginTop: '12px', fontStyle: 'italic',
                opacity: bannerVisible ? 1 : 0,
                transform: bannerVisible ? 'translateY(0)' : 'translateY(24px)',
                transition: 'opacity 0.9s ease 0.25s, transform 0.9s ease 0.25s',
              }}>
                {format(new Date(album.eventDate), 'MMMM dd, yyyy')}
              </p>
            )}
            {!isClient && (
              <div style={{
                marginTop: '20px', background: 'rgba(255,255,255,0.14)', backdropFilter: 'blur(8px)',
                borderRadius: '50px', padding: '8px 22px', color: 'rgba(255,255,255,0.82)', fontSize: '13px',
                border: '1px solid rgba(255,255,255,0.25)',
                opacity: bannerVisible ? 1 : 0, transition: 'opacity 0.9s ease 0.4s',
              }}>
                Guest view — Sign in as client to download photos
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Event Filter Tabs ── */}
      <div style={{ background: '#fff', borderBottom: '1px solid var(--border)', position: 'sticky', top: '70px', zIndex: 100 }}>
        <div className="container" style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
          <div style={{ display: 'flex', minWidth: 'max-content' }}>
            <EventTab label={`General Photos (${generalPhotoCount})`} active={activeEvent === 'general' && !showLiked} onClick={() => handleEventChange('general')} />
            {events.map(ev => (
              <EventTab key={ev._id} label={`${ev.name} (${ev.photoCount || 0})`} active={activeEvent === ev._id && !showLiked} onClick={() => handleEventChange(ev._id)} />
            ))}
            {isClient && likedPhotos.length > 0 && (
              <EventTab label={`Liked (${likedPhotos.length})`} active={showLiked} onClick={() => setShowLiked(true)} icon={<FiHeart size={14} />} />
            )}
          </div>
        </div>
      </div>

      {/* ── Photos Grid — LARGER professional layout ── */}
      <section className="section-padding">
        <div className="container">
          {loading ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '12px' }}>
              {[...Array(12)].map((_, i) => <div key={i} className="skeleton" style={{ aspectRatio: '4/3', borderRadius: 'var(--radius-sm)' }} />)}
            </div>
          ) : showLiked ? (
            <LikedPhotosView albumId={albumId} likedIds={likedPhotos} token={token} isClient={isClient}
              onOpen={(list, i) => openLightbox(list, i)} onLike={handleLike} onShare={handleShare} />
          ) : (
            <>
              {/* Large masonry-style grid */}
             <>{/* Desktop: masonry | Mobile: 2-col Instagram */}
<div className="album-grid-desktop" style={{ columns: '3 300px', columnGap: '12px' }}>
  {photos.map((photo, i) => (
    <ClientPhotoCard key={photo._id} photo={photo} index={i}
      liked={likedPhotos.includes(photo._id)} isClient={isClient}
      onLike={() => handleLike(photo._id)}
      onOpen={() => openLightbox(photos, i)}
      onShare={handleShare} />
  ))}
</div>

<div className="album-grid-mobile" style={{ display: 'none', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
  {photos.map((photo, i) => (
    <div key={photo._id} onClick={() => openLightbox(photos, i)}
      style={{ aspectRatio: '1/1', borderRadius: '4px', overflow: 'hidden', cursor: 'zoom-in', background: '#111', position: 'relative' }}>
      <img src={photo.displayUrl || photo.imageUrl} alt={photo.refNumber}
        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        loading="lazy" />
      {likedPhotos.includes(photo._id) && (
        <div style={{ position: 'absolute', top: '6px', left: '6px' }}>
          <FiHeart size={14} fill="#e74c3c" color="#e74c3c" />
        </div>
      )}
    </div>
  ))}
</div></>
              {photos.length === 0 && (
                <p style={{ color: 'var(--subtext)', textAlign: 'center', padding: '60px 0', fontSize: '18px' }}>No photos in this section yet.</p>
              )}
              <Pagination currentPage={currentPage} totalPages={totalPages}
                onPageChange={p => { fetchPhotos(p, activeEvent); window.scrollTo({ top: 0, behavior: 'smooth' }) }} />
            </>
          )}
        </div>
      </section>


      {/* Lightbox */}
     {/* <Lightbox
  open={lightboxIndex >= 0} close={() => setLightboxIndex(-1)}
  index={lightboxIndex} slides={slides}
  plugins={isClient ? [Download, Zoom] : [Zoom]}
  styles={{
  container: { backgroundColor: 'rgba(255,255,255,0.98)' },
  root: { '--yarl__zindex': '9000' },
}}
  on={{ view: ({ index }) => setLightboxIndex(index) }}
/> */}

      {/* Reference + Share bar when lightbox open */}
    {/* {lightboxIndex >= 0 && lightboxPhotos[lightboxIndex] && isClient &&
  createPortal(
    <LightboxFooter
      photo={lightboxPhotos[lightboxIndex]}
      isClient={isClient}
      liked={likedPhotos.includes(lightboxPhotos[lightboxIndex]?._id)}
      onLike={() => handleLike(lightboxPhotos[lightboxIndex]?._id)}
      onShare={handleShare}
    />,
    document.body
  )
} */}


{lightboxIndex >= 0 && lightboxPhotos[lightboxIndex] && (
  <CustomLightbox
    photos={lightboxPhotos}
    index={lightboxIndex}
    isClient={isClient}
    liked={likedPhotos.includes(lightboxPhotos[lightboxIndex]?._id)}
    onLike={() => handleLike(lightboxPhotos[lightboxIndex]?._id)}
    onClose={() => setLightboxIndex(-1)}
    onChange={(i) => setLightboxIndex(i)}
  />
)}
      {showReviewPopup && <GoogleReviewPopup onClose={() => closeReviewPopup(REVIEW_SNOOZE_DAYS)} onDone={() => closeReviewPopup(3650)} />}

      <Footer />

      <style>{`
        @media (max-width: 600px) { .client-photo-cols { columns: 1 !important; } }
      `}</style>
    </div>
  )
}


function EventTab({ label, active, onClick, icon }) {
  return (
    <button onClick={onClick} style={{
      padding: '15px 20px', border: 'none', background: 'none', whiteSpace: 'nowrap',
      fontFamily: 'var(--font-body)', fontSize: '14px', fontWeight: active ? 600 : 400,
      color: active ? 'var(--heading)' : 'var(--subtext)',
      borderBottom: active ? '2px solid var(--btn-bg)' : '2px solid transparent',
      cursor: 'pointer', transition: 'all 0.3s',
      display: 'inline-flex', alignItems: 'center', gap: '6px',
    }}>
      {icon}{label}
    </button>
  )
}

function ClientPhotoCard({ photo, index, liked, isClient, onLike, onOpen, onShare }) {
  const [hovered, setHovered] = useState(false)
  const aspectRatios = ['4/3', '3/4', '1/1', '4/5', '4/3', '3/4']
  const ar = aspectRatios[index % aspectRatios.length]

  return (
    <div onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      style={{ position: 'relative', borderRadius: 'var(--radius-sm)', overflow: 'hidden', marginBottom: '12px', breakInside: 'avoid', background: '#111' }}>
      <div onClick={onOpen} style={{ cursor: 'zoom-in' }}>
        <LazyImage src={photo.displayUrl || photo.imageUrl} alt={photo.refNumber}
          style={{ aspectRatio: ar, opacity: hovered ? 0.82 : 1, transition: 'opacity 0.3s', transform: hovered ? 'scale(1.02)' : 'scale(1)', transitionProperty: 'opacity, transform', transitionDuration: '0.4s' }} />
      </div>

      {/* Action icons on hover */}
      {hovered && isClient && (
        <div style={{ position: 'absolute', top: '10px', right: '10px', display: 'flex', gap: '7px' }}>
          <ActionBtn icon={<FiHeart size={14} fill={liked ? '#e74c3c' : 'none'} color={liked ? '#e74c3c' : '#fff'} />} onClick={onLike} title={liked ? 'Unlike' : 'Like'} />
          <a href={(photo.downloadUrl || photo.displayUrl || photo.imageUrl)} download={`${photo.refNumber}.jpg`} target="_blank" rel="noopener noreferrer">
            <ActionBtn icon={<FiDownload size={14} color="#fff" />} title="Download" />
          </a>
          <ActionBtn icon={<FiLink size={14} color="#fff" />} onClick={() => onShare(photo, 'copy')} title="Copy link" />
        </div>
      )}

      {liked && !hovered && (
        <div style={{ position: 'absolute', top: '10px', left: '10px' }}>
          <FiHeart size={16} fill="#e74c3c" color="#e74c3c" />
        </div>
      )}

      {/* Ref number */}
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '6px 10px', background: 'linear-gradient(transparent, rgba(0,0,0,0.55))' }}>
        <span style={{ color: 'rgba(255,255,255,0.65)', fontSize: '10px', fontFamily: 'var(--font-body)', letterSpacing: '0.08em' }}>{photo.refNumber}</span>
      </div>
    </div>
  )
}

function ActionBtn({ icon, onClick, title }) {
  return (
    <button onClick={onClick} title={title} style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)', border: '1px solid rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.2s' }}
      onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,0,0,0.8)'}
      onMouseLeave={e => e.currentTarget.style.background = 'rgba(0,0,0,0.55)'}>
      {icon}
    </button>
  )
}

function LikedPhotosView({ albumId, likedIds, token, isClient, onOpen, onLike, onShare }) {
  const [photos, setPhotos] = useState([])
  useEffect(() => {
    if (!likedIds.length) { setPhotos([]); return }
    axios.post(`/api/client-albums/${albumId}/liked-photos`, { photoIds: likedIds }, { headers: token === 'public' ? {} : { 'Album-Token': token } })
      .then(r => setPhotos(r.data)).catch(() => {})
  }, [likedIds])

  if (!photos.length) return (
    <div style={{ textAlign: 'center', padding: '60px 0' }}>
      <FiHeart size={40} color="var(--subtext)" style={{ opacity: 0.3, display: 'block', margin: '0 auto 16px' }} />
      <p style={{ color: 'var(--subtext)', fontSize: '18px' }}>No liked photos yet — tap the heart icon while browsing!</p>
    </div>
  )

  return (
    <div style={{ columns: '3 300px', columnGap: '12px' }}>
      {photos.map((photo, i) => (
        <ClientPhotoCard key={photo._id} photo={photo} index={i} liked={true} isClient={isClient}
          onLike={() => onLike(photo._id)} onOpen={() => onOpen(photos, i)} onShare={onShare} />
      ))}
    </div>
  )
}

// function LightboxFooter({ photo, isClient, liked, onLike, onShare }) {
//   const [showShareModal, setShowShareModal] = useState(false)
//   const [copied, setCopied] = useState(false)

//   const shareUrl = (photo?.displayUrl || photo?.imageUrl) || ''

//   const handleCopy = () => {
//     navigator.clipboard.writeText(shareUrl)
//     setCopied(true)
//     setTimeout(() => setCopied(false), 2500)
//   }

//   const PLATFORMS = [
//     {
//       label: 'WhatsApp',
//       color: '#25D366',
//       icon: (
//         <svg width="20" height="20" viewBox="0 0 32 32" fill="none">
//           <path d="M16 2C8.268 2 2 8.268 2 16c0 2.44.638 4.731 1.757 6.72L2 30l7.52-1.724A13.93 13.93 0 0016 30c7.732 0 14-6.268 14-14S23.732 2 16 2z" fill="currentColor"/>
//           <path d="M22.003 19.3c-.32-.16-1.89-.933-2.183-1.04-.293-.107-.506-.16-.72.16-.213.32-.826 1.04-.013 1.253-.107.32-.32.107-.64-.053-.32-.16-1.35-.498-2.57-1.587-.95-.847-1.59-1.893-1.777-2.213-.187-.32-.02-.493.14-.653.144-.143.32-.373.48-.56.16-.187.213-.32.32-.533.107-.213.053-.4-.027-.56-.08-.16-.72-1.733-.986-2.373-.26-.627-.52-.54-.72-.55l-.613-.01a1.18 1.18 0 00-.853.4c-.293.32-1.12 1.093-1.12 2.667 0 1.573 1.147 3.093 1.307 3.307.16.213 2.253 3.44 5.46 4.827.763.33 1.36.527 1.823.673.767.24 1.466.207 2.02.127.616-.093 1.893-.773 2.16-1.52.267-.747.267-1.387.187-1.52-.08-.133-.293-.213-.613-.373z" fill="#fff"/>
//         </svg>
//       ),
//       url: `https://wa.me/?text=${encodeURIComponent('Check out this photo: ' + shareUrl)}`,
//     },
//     {
//       label: 'Facebook',
//       color: '#1877F2',
//       icon: (
//         <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
//           <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.413c0-3.025 1.791-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.97h-1.513c-1.491 0-1.956.93-1.956 1.886v2.265h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z"/>
//         </svg>
//       ),
//       url: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
//     },
//     {
//       label: 'Twitter',
//       color: '#000',
//       icon: (
//         <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
//           <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
//         </svg>
//       ),
//       url: `https://twitter.com/intent/tweet?text=${encodeURIComponent('Check out this photo!')}&url=${encodeURIComponent(shareUrl)}`,
//     },
//     {
//       label: 'Pinterest',
//       color: '#E60023',
//       icon: (
//         <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
//           <path d="M12 0C5.373 0 0 5.373 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 01.083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.632-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0z"/>
//         </svg>
//       ),
//       url: `https://pinterest.com/pin/create/button/?url=${encodeURIComponent(shareUrl)}&media=${encodeURIComponent(shareUrl)}`,
//     },
//     {
//       label: 'Telegram',
//       color: '#2AABEE',
//       icon: (
//         <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
//           <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
//         </svg>
//       ),
//       url: `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent('Check out this photo!')}`,
//     },
//     {
//       label: 'Email',
//       color: '#555',
//       icon: (
//         <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//           <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
//           <polyline points="22,6 12,13 2,6"/>
//         </svg>
//       ),
//       url: `mailto:?subject=Photo from Magic Arts&body=Check out this photo: ${encodeURIComponent(shareUrl)}`,
//     },
//   ]

// const footer = (
//   <div
//     style={{
//       position: 'fixed', bottom: 0, left: 0, right: 0,
//       zIndex: 2147483647,
//       background: 'rgba(255,255,255,0.97)',
//       borderTop: '1px solid var(--border)',
//       padding: '12px 24px',
//       display: 'flex', alignItems: 'center',
//       justifyContent: 'space-between',
//       gap: '12px', flexWrap: 'wrap',
//       pointerEvents: 'all',
//     }}
//     onMouseDown={e => e.stopPropagation()}
//     onClick={e => e.stopPropagation()}
//   >
//     <span style={{ fontFamily: 'var(--font-body)', fontSize: '13px', color: 'var(--subtext)', letterSpacing: '0.08em' }}>
//       Ref: <strong style={{ color: 'var(--heading)' }}>{photo?.refNumber}</strong>
//     </span>

//     <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
     
//       <button
//         onMouseDown={e => e.stopPropagation()}
//         onClick={(e) => { e.stopPropagation(); onLike(); }}
//         style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: '1.5px solid var(--border)', borderRadius: '50px', padding: '7px 14px', cursor: 'pointer', fontFamily: 'var(--font-body)', fontSize: '13px' }}>
//         <FiHeart size={14} fill={liked ? '#e74c3c' : 'none'} color={liked ? '#e74c3c' : 'var(--heading)'} />
//         {liked ? 'Liked' : 'Like'}
//       </button>

      
//       <button
//         onMouseDown={e => e.stopPropagation()}
//         onClick={(e) => { e.stopPropagation(); setShowShareModal(true); }}
//         style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: '1.5px solid var(--border)', borderRadius: '50px', padding: '7px 14px', cursor: 'pointer', fontFamily: 'var(--font-body)', fontSize: '13px', color: 'var(--heading)' }}>
//         <FiShare2 size={14} /> Share
//       </button>

    
//       <button
//         onMouseDown={e => e.stopPropagation()}
//         onClick={async (e) => {
//           e.stopPropagation()
//           try {
//             const res = await fetch((photo?.downloadUrl || photo?.displayUrl || photo?.imageUrl))
//             const blob = await res.blob()
//             const url = window.URL.createObjectURL(blob)
//             const a = document.createElement('a')
//             a.href = url
//             a.download = `${photo?.refNumber || 'photo'}.jpg`
//             document.body.appendChild(a)
//             a.click()
//             document.body.removeChild(a)
//             window.URL.revokeObjectURL(url)
//           } catch {
//             window.open((photo?.downloadUrl || photo?.displayUrl || photo?.imageUrl), '_blank')
//           }
//         }}
//         style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'var(--btn-bg)', border: 'none', borderRadius: '50px', padding: '7px 16px', cursor: 'pointer', fontFamily: 'var(--font-body)', fontSize: '13px', color: 'var(--heading)', fontWeight: 500 }}>
//         <FiDownload size={14} /> Download
//       </button>
//     </div>
//   </div>
// )

// const shareModal = showShareModal ? (
//   <div
//     onMouseDown={e => e.stopPropagation()}
//     onClick={(e) => { e.stopPropagation(); setShowShareModal(false); }}
//     style={{ position: 'fixed', inset: 0, background: 'rgba(16,15,23,0.65)', zIndex: 2147483647, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
//     <div
//       onClick={e => e.stopPropagation()}
//       onMouseDown={e => e.stopPropagation()}
//       style={{ background: '#fff', borderRadius: '20px', padding: '32px', maxWidth: '440px', width: '100%', boxShadow: '0 24px 80px rgba(0,0,0,0.25)' }}>

//       <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
//         <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', color: 'var(--heading)' }}>Share Photo</h3>
//         <button onClick={(e) => { e.stopPropagation(); setShowShareModal(false); }}
//           style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--subtext)', padding: '4px', display: 'flex', alignItems: 'center' }}>
//           <FiX size={20} />
//         </button>
//       </div>

//       <div style={{ marginBottom: '24px' }}>
//         <div style={{ fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--subtext)', marginBottom: '10px', fontFamily: 'var(--font-body)' }}>Copy Link</div>
//         <div style={{ display: 'flex', gap: '8px' }}>
//           <input readOnly value={shareUrl}
//             onClick={e => e.target.select()}
//             style={{ flex: 1, padding: '10px 14px', border: '1.5px solid var(--border)', borderRadius: '50px', fontFamily: 'var(--font-body)', fontSize: '12px', color: 'var(--subtext)', outline: 'none', background: 'var(--bg)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} />
//           <button onClick={(e) => { e.stopPropagation(); handleCopy(); }}
//             style={{ padding: '10px 20px', borderRadius: '50px', border: 'none', background: copied ? '#22c55e' : 'var(--btn-bg)', color: 'var(--heading)', fontFamily: 'var(--font-body)', fontSize: '13px', fontWeight: 600, cursor: 'pointer', transition: 'all 0.3s', whiteSpace: 'nowrap' }}>
//             {copied ? '✓ Copied!' : 'Copy'}
//           </button>
//         </div>
//       </div>

//       <div style={{ fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--subtext)', marginBottom: '14px', fontFamily: 'var(--font-body)' }}>Share on</div>
//       <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
//         {PLATFORMS.map(p => (
//           <a key={p.label} href={p.url} target="_blank" rel="noopener noreferrer"
//             onClick={e => e.stopPropagation()}
//             style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '7px', padding: '14px 8px', borderRadius: '12px', border: '1.5px solid var(--border)', textDecoration: 'none', color: p.color, transition: 'all 0.25s', background: '#fff' }}
//             onMouseEnter={e => { e.currentTarget.style.background = p.color + '12'; e.currentTarget.style.borderColor = p.color }}
//             onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.borderColor = 'var(--border)' }}>
//             {p.icon}
//             <span style={{ fontSize: '11px', fontFamily: 'var(--font-body)', fontWeight: 500, color: 'var(--heading)' }}>{p.label}</span>
//           </a>
//         ))}
//       </div>
//       <p style={{ fontSize: '12px', color: 'var(--subtext)', marginTop: '16px', textAlign: 'center', lineHeight: 1.6 }}>
//         For Instagram — copy the link above and paste it in your story or post.
//       </p>
//     </div>
//   </div>
// ) : null

// return (
//   <>
//     {createPortal(footer, document.body)}
//     {shareModal && createPortal(shareModal, document.body)}
//   </>
// )
// }


function CustomLightbox({ photos, index, isClient, liked, onLike, onClose, onChange }) {
  const [showShareModal, setShowShareModal] = useState(false)
  const [copied, setCopied] = useState(false)
  const photo = photos[index]
  const shareUrl = (photo?.displayUrl || photo?.imageUrl) || ''

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onChange(Math.min(index + 1, photos.length - 1))
      if (e.key === 'ArrowLeft') onChange(Math.max(index - 1, 0))
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [index, photos.length])

  const handleDownload = async () => {
    try {
      const res = await fetch((photo?.downloadUrl || photo?.displayUrl || photo?.imageUrl))
      const blob = await res.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${photo?.refNumber || 'photo'}.jpg`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
    } catch {
      window.open((photo?.downloadUrl || photo?.displayUrl || photo?.imageUrl), '_blank')
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl)
    setCopied(true)
    toast.success('Link copied!')
    setTimeout(() => setCopied(false), 2500)
  }

  // const PLATFORMS = [
  //   { label: 'WhatsApp', color: '#25D366', href: `https://wa.me/?text=${encodeURIComponent('Check out this photo: ' + shareUrl)}` },
  //   { label: 'Facebook', color: '#1877F2', href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}` },
  //   { label: 'Twitter',  color: '#000',    href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}` },
  //   { label: 'Telegram', color: '#2AABEE', href: `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}` },
  //   { label: 'Pinterest',color: '#E60023', href: `https://pinterest.com/pin/create/button/?url=${encodeURIComponent(shareUrl)}&media=${encodeURIComponent(shareUrl)}` },
  //   { label: 'Email',    color: '#555555', href: `mailto:?subject=Photo from Magic Arts&body=${encodeURIComponent('Check out: ' + shareUrl)}` },
  //   {
  //     label: 'Instagram', color: '#E1306C', href: '#',
  //     onClick: (e) => {
  //       e.preventDefault()
  //       navigator.clipboard.writeText(shareUrl)
  //       toast.success('Link copied! Paste it on Instagram.', { duration: 6000 })
  //     }
  //   },
  // ]



  const PLATFORMS = [
  {
    label: 'WhatsApp', color: '#25D366',
    href: `https://wa.me/?text=${encodeURIComponent('Check out this photo: ' + shareUrl)}`,
    icon: <svg width="22" height="22" viewBox="0 0 32 32" fill="none"><path d="M16 2C8.268 2 2 8.268 2 16c0 2.44.638 4.731 1.757 6.72L2 30l7.52-1.724A13.93 13.93 0 0016 30c7.732 0 14-6.268 14-14S23.732 2 16 2z" fill="currentColor"/><path d="M22.003 19.3c-.32-.16-1.89-.933-2.183-1.04-.293-.107-.506-.16-.72.16-.213.32-.826 1.04-.013 1.253-.107.32-.32.107-.64-.053-.32-.16-1.35-.498-2.57-1.587-.95-.847-1.59-1.893-1.777-2.213-.187-.32-.02-.493.14-.653.144-.143.32-.373.48-.56.16-.187.213-.32.32-.533.107-.213.053-.4-.027-.56-.08-.16-.72-1.733-.986-2.373-.26-.627-.52-.54-.72-.55l-.613-.01a1.18 1.18 0 00-.853.4c-.293.32-1.12 1.093-1.12 2.667 0 1.573 1.147 3.093 1.307 3.307.16.213 2.253 3.44 5.46 4.827.763.33 1.36.527 1.823.673.767.24 1.466.207 2.02.127.616-.093 1.893-.773 2.16-1.52.267-.747.267-1.387.187-1.52-.08-.133-.293-.213-.613-.373z" fill="#fff"/></svg>,
  },
  {
    label: 'Facebook', color: '#1877F2',
    href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.413c0-3.025 1.791-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.97h-1.513c-1.491 0-1.956.93-1.956 1.886v2.265h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z"/></svg>,
  },
  {
    label: 'Twitter', color: '#000000',
    href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}`,
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>,
  },
  {
    label: 'Telegram', color: '#2AABEE',
    href: `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}`,
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>,
  },
  {
    label: 'Pinterest', color: '#E60023',
    href: `https://pinterest.com/pin/create/button/?url=${encodeURIComponent(shareUrl)}&media=${encodeURIComponent(shareUrl)}`,
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.373 0 0 5.373 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 01.083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.632-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0z"/></svg>,
  },
  {
    label: 'Instagram', color: '#E1306C',
    href: '#',
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>,
    onClick: (e) => {
      e.preventDefault()
      navigator.clipboard.writeText(shareUrl)
      toast.success('Link copied! Paste it on Instagram.', { duration: 6000 })
    }
  },
  {
    label: 'Email', color: '#555555',
    href: `mailto:?subject=Photo from Magic Arts&body=${encodeURIComponent('Check out: ' + shareUrl)}`,
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>,
  },
]
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 10000,
      background: 'rgba(255,255,255,0.98)',
      display: 'flex', flexDirection: 'column',
    }}>
      {/* Top toolbar */}
      <div style={{
        display: 'flex', justifyContent: 'flex-end', alignItems: 'center',
        padding: '12px 16px', gap: '8px',
        background: 'rgba(255,255,255,0.95)', borderBottom: '1px solid var(--border)',
      }}>
        <button onClick={onClose}
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '6px', display: 'flex', alignItems: 'center', color: 'var(--heading)' }}>
          <FiX size={22} />
        </button>
      </div>

      {/* Image area */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden', background: '#f5f5f5' }}>
        {/* Prev */}
        {index > 0 && (
          <button onClick={() => onChange(index - 1)}
            style={{ position: 'absolute', left: '16px', zIndex: 2, background: 'rgba(0,0,0,0.4)', border: 'none', borderRadius: '50%', width: '44px', height: '44px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '22px' }}>
            ‹
          </button>
        )}

        <img
          src={(photo?.displayUrl || photo?.imageUrl)}
          alt={photo?.refNumber}
          style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', display: 'block' }}
        />

        {/* Next */}
        {index < photos.length - 1 && (
          <button onClick={() => onChange(index + 1)}
            style={{ position: 'absolute', right: '16px', zIndex: 2, background: 'rgba(0,0,0,0.4)', border: 'none', borderRadius: '50%', width: '44px', height: '44px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '22px' }}>
            ›
          </button>
        )}
      </div>

      {/* Bottom footer */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 24px', gap: '12px', flexWrap: 'wrap',
        background: 'rgba(255,255,255,0.97)', borderTop: '1px solid var(--border)',
      }}>
        <span style={{ fontFamily: 'var(--font-body)', fontSize: '13px', color: 'var(--subtext)' }}>
          Ref: <strong style={{ color: 'var(--heading)' }}>{photo?.refNumber}</strong>
        </span>

        {isClient && (
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            {/* Like */}
            <button onClick={onLike}
              style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: '1.5px solid var(--border)', borderRadius: '50px', padding: '7px 14px', cursor: 'pointer', fontFamily: 'var(--font-body)', fontSize: '13px' }}>
              <FiHeart size={14} fill={liked ? '#e74c3c' : 'none'} color={liked ? '#e74c3c' : 'var(--heading)'} />
              {liked ? 'Liked' : 'Like'}
            </button>

            {/* Share */}
            <button onClick={() => setShowShareModal(true)}
              style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: '1.5px solid var(--border)', borderRadius: '50px', padding: '7px 14px', cursor: 'pointer', fontFamily: 'var(--font-body)', fontSize: '13px', color: 'var(--heading)' }}>
              <FiShare2 size={14} /> Share
            </button>

            {/* Download */}
            <button onClick={handleDownload}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'var(--btn-bg)', border: 'none', borderRadius: '50px', padding: '7px 16px', cursor: 'pointer', fontFamily: 'var(--font-body)', fontSize: '13px', color: 'var(--heading)', fontWeight: 500 }}>
              <FiDownload size={14} /> Download
            </button>
          </div>
        )}
      </div>

      {/* Share Modal */}
      {showShareModal && (
        <div onClick={() => setShowShareModal(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(16,15,23,0.65)', zIndex: 10001, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
          <div onClick={e => e.stopPropagation()}
            style={{ background: '#fff', borderRadius: '20px', padding: '32px', maxWidth: '460px', width: '100%', boxShadow: '0 24px 80px rgba(0,0,0,0.25)' }}>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', color: 'var(--heading)' }}>Share Photo</h3>
              <button onClick={() => setShowShareModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--subtext)', display: 'flex', alignItems: 'center' }}>
                <FiX size={20} />
              </button>
            </div>

            {/* Copy Link */}
            <div style={{ marginBottom: '24px' }}>
              <div style={{ fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--subtext)', marginBottom: '10px', fontFamily: 'var(--font-body)' }}>Copy Link</div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input readOnly value={shareUrl} onClick={e => e.target.select()}
                  style={{ flex: 1, padding: '10px 14px', border: '1.5px solid var(--border)', borderRadius: '50px', fontFamily: 'var(--font-body)', fontSize: '12px', color: 'var(--subtext)', outline: 'none', background: 'var(--bg)' }} />
                <button onClick={handleCopy}
                  style={{ padding: '10px 20px', borderRadius: '50px', border: 'none', background: copied ? '#22c55e' : 'var(--btn-bg)', color: 'var(--heading)', fontFamily: 'var(--font-body)', fontSize: '13px', fontWeight: 600, cursor: 'pointer', transition: 'all 0.3s', whiteSpace: 'nowrap' }}>
                  {copied ? '✓ Copied!' : 'Copy'}
                </button>
              </div>
            </div>

            {/* Platforms */}
            <div style={{ fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--subtext)', marginBottom: '14px', fontFamily: 'var(--font-body)' }}>Share on</div>
           <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
  {PLATFORMS.map(p => (
    <a key={p.label} href={p.href}
      target={p.href === '#' ? undefined : '_blank'}
      rel={p.href === '#' ? undefined : 'noopener noreferrer'}
      onClick={p.onClick}
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', padding: '16px 8px', borderRadius: '14px', border: '1.5px solid var(--border)', textDecoration: 'none', transition: 'all 0.25s', background: '#fff', color: p.color, cursor: 'pointer' }}
      onMouseEnter={e => { e.currentTarget.style.background = p.color + '12'; e.currentTarget.style.borderColor = p.color; e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = `0 6px 20px ${p.color}30` }}
      onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none' }}>
      {p.icon}
      <span style={{ fontSize: '10px', fontFamily: 'var(--font-body)', fontWeight: 600, color: 'var(--heading)', letterSpacing: '0.03em' }}>{p.label}</span>
    </a>
  ))}
</div>
            <p style={{ fontSize: '12px', color: 'var(--subtext)', marginTop: '16px', textAlign: 'center', lineHeight: 1.6 }}>
              For Instagram — copy the link and paste it in your story or bio.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}


function GoogleReviewPopup({ onClose, onDone }) {
  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)
  const [text, setText] = useState('')

  const pickRating = (n) => {
    setRating(n)
    setText(n >= 4 ? REVIEW_SUGGESTIONS[0] : '')
  }

  const goToGoogle = () => {
    // Open Google's own review box (user must sign in and press "Post" there)
    window.open(GOOGLE_WRITE_REVIEW_URL, '_blank', 'noopener,noreferrer')
    if (text.trim()) {
      navigator.clipboard?.writeText(text.trim()).then(
        () => toast.success('Review text copied. Paste it on Google and press Post.', { duration: 7000 }),
        () => {}
      )
    }
    onDone()
  }

  const shown = hover || rating

  return (
    <div onClick={onClose}
      style={{ position: 'fixed', inset: 0, background: 'rgba(16,15,23,0.6)', zIndex: 10050, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div onClick={e => e.stopPropagation()}
        style={{ position: 'relative', background: '#fff', borderRadius: '20px', padding: '30px 26px 24px', maxWidth: '440px', width: '100%', boxShadow: '0 24px 80px rgba(0,0,0,0.3)', textAlign: 'center' }}>
        <button onClick={onClose} aria-label="Close"
          style={{ position: 'absolute', top: '12px', right: '12px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--subtext)', display: 'flex' }}>
          <FiX size={20} />
        </button>

        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '26px', color: 'var(--heading)', marginBottom: '8px' }}>
          Loved your photos?
        </h3>
        <p style={{ fontFamily: 'var(--font-body)', fontSize: '14px', color: 'var(--subtext)', marginBottom: '18px', lineHeight: 1.6 }}>
          Please rate Magic Arts on Google. It takes less than a minute and helps us a lot.
        </p>

        {/* Stars */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', marginBottom: '16px' }} onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map(n => (
            <button key={n} onClick={() => pickRating(n)} onMouseEnter={() => setHover(n)} aria-label={`${n} star${n > 1 ? 's' : ''}`}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px', display: 'flex' }}>
              <FiStar size={36} fill={n <= shown ? '#FBBC04' : 'none'} color={n <= shown ? '#FBBC04' : '#c9c9c9'} />
            </button>
          ))}
        </div>

        {rating >= 4 && (
          <div style={{ textAlign: 'left', marginBottom: '16px' }}>
            <div style={{ fontSize: '11px', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--subtext)', marginBottom: '8px', fontFamily: 'var(--font-body)' }}>
              Choose a message (you can edit it)
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '8px' }}>
              {REVIEW_SUGGESTIONS.map((t, i) => (
                <button key={i} onClick={() => setText(t)}
                  style={{ padding: '5px 12px', borderRadius: '50px', border: `1.5px solid ${text === t ? 'var(--btn-bg)' : 'var(--border)'}`, background: text === t ? 'var(--btn-bg)' : '#fff', color: 'var(--heading)', fontFamily: 'var(--font-body)', fontSize: '12px', cursor: 'pointer' }}>
                  Option {i + 1}
                </button>
              ))}
            </div>
            <textarea value={text} onChange={e => setText(e.target.value)} rows={3}
              style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', border: '1.5px solid var(--border)', borderRadius: '12px', fontFamily: 'var(--font-body)', fontSize: '13px', resize: 'none', outline: 'none' }} />
          </div>
        )}

        {rating > 0 && rating < 4 && (
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '13px', color: 'var(--subtext)', marginBottom: '16px', lineHeight: 1.6 }}>
            Thank you for your honest feedback. You can share your experience on Google in your own words.
          </p>
        )}

        <button onClick={goToGoogle} disabled={rating === 0}
          style={{ width: '100%', padding: '13px', borderRadius: '50px', border: 'none', background: rating === 0 ? '#e5e5e5' : 'var(--btn-bg)', color: 'var(--heading)', fontFamily: 'var(--font-body)', fontSize: '14px', fontWeight: 600, cursor: rating === 0 ? 'not-allowed' : 'pointer', marginBottom: '10px' }}>
          {rating >= 4 && text.trim() ? 'Copy & write on Google' : 'Write on Google'}
        </button>
        <button onClick={onClose}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--subtext)', fontFamily: 'var(--font-body)', fontSize: '13px' }}>
          Maybe later
        </button>
        <p style={{ fontSize: '11px', color: 'var(--subtext)', marginTop: '10px', lineHeight: 1.5 }}>
          Google will open in a new tab. Sign in and press Post to publish your review.
        </p>
      </div>
    </div>
  )
}