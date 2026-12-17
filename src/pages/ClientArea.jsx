import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import LazyImage from '../components/LazyImage'
import axios from 'axios'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

export default function ClientArea() {
  const [albums, setAlbums] = useState([])
  const [loading, setLoading] = useState(true)
  const [passwordModal, setPasswordModal] = useState(null)
  const [password, setPassword] = useState('')
  const [signinType, setSigninType] = useState('client')
  const [unlocking, setUnlocking] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    axios.get('/api/client-albums')
      .then(r => setAlbums(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

 const handleAlbumClick = (album) => {
  if (!album.isLocked) {
    // Store a public session so ClientAlbum knows access is allowed
 sessionStorage.setItem(`album_${album._id}`, JSON.stringify({ type: 'public', token: 'public' }))



    navigate(`/client-area/${album._id}`)
    return
  }
  setPasswordModal(album); setPassword(''); setSigninType('client')
}

  const handleUnlock = async () => {
    if (!password) { toast.error('Please enter a password.'); return }
    setUnlocking(true)
    try {
      const res = await axios.post(`/api/client-albums/${passwordModal._id}/unlock`, {
        password, type: signinType
      })
      sessionStorage.setItem(`album_${passwordModal._id}`, JSON.stringify({ type: signinType, token: res.data.token }))
      toast.success('Album unlocked!')
      setPasswordModal(null)
      navigate(`/client-area/${passwordModal._id}`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Incorrect password.')
    }
    setUnlocking(false)
  }

  return (
    <div style={{ background: 'var(--bg)' }}>
      <Navbar />

      {/* Header */}
      <div style={{ background: 'var(--heading)', paddingTop: '140px', paddingBottom: '80px', textAlign: 'center' }}>
        <div className="container">
          <span className="section-label" style={{ color: 'var(--btn-bg)' }}>Private Gallery</span>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(40px, 7vw, 72px)', color: '#fff', fontWeight: 600 }}>
            Client Area
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '16px', maxWidth: '500px', margin: '16px auto 0', fontWeight: 300, lineHeight: 1.8 }}>
            Your personal gallery awaits. Click your album below and enter the password provided by Magic Arts to access your photos.
          </p>
        </div>
      </div>

      <section className="section-padding">
        <div className="container">
          {loading ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
              {[...Array(6)].map((_, i) => <div key={i} className="skeleton" style={{ height: '300px', borderRadius: 'var(--radius)' }} />)}
            </div>
          ) : albums.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '80px 0' }}>
              <p style={{ fontSize: '20px', color: 'var(--subtext)' }}>No albums available yet.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
              {albums.map(album => (
                <AlbumCard key={album._id} album={album} onClick={() => handleAlbumClick(album)} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Password Modal */}
      {passwordModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(16,15,23,0.7)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}
          onClick={e => e.target === e.currentTarget && setPasswordModal(null)}>
          <div style={{ background: '#fff', borderRadius: 'var(--radius)', padding: '48px', maxWidth: '440px', width: '100%', boxShadow: '0 24px 64px rgba(0,0,0,0.3)' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '28px', marginBottom: '8px' }}>Access Album</h3>
            <p style={{ color: 'var(--subtext)', fontSize: '14px', marginBottom: '28px' }}>
              {passwordModal.clientName}'s {passwordModal.category} album
            </p>

            {/* Sign In Type Toggle */}
            <div style={{ display: 'flex', gap: '0', marginBottom: '24px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
              {['client', 'guest'].map(type => (
                <button key={type} onClick={() => setSigninType(type)} style={{
                  flex: 1, padding: '12px', border: 'none', cursor: 'pointer',
                  background: signinType === type ? 'var(--btn-bg)' : 'transparent',
                  fontFamily: 'var(--font-body)', fontSize: '14px', fontWeight: 500,
                  color: 'var(--heading)', transition: 'all 0.3s',
                  textTransform: 'capitalize',
                }}>
                  Sign in as {type}
                </button>
              ))}
            </div>

            {signinType === 'guest' && (
              <div style={{ background: 'rgba(198,158,240,0.1)', borderRadius: 'var(--radius-sm)', padding: '12px 16px', marginBottom: '20px', fontSize: '13px', color: 'var(--subtext)' }}>
                ℹ️ Guest access is view-only. Downloading and sharing photos requires client sign-in.
              </div>
            )}

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '12px', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--subtext)', marginBottom: '8px' }}>Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter password…"
                onKeyDown={e => e.key === 'Enter' && handleUnlock()}
                style={{ width: '100%', padding: '14px 16px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-body)', fontSize: '14px', outline: 'none' }}
                autoFocus
              />
            </div>

            <button onClick={handleUnlock} disabled={unlocking} className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
              {unlocking ? 'Verifying…' : 'Enter Album →'}
            </button>
          </div>
        </div>
      )}

      <Footer />
    </div>
  )
}

function AlbumCard({ album, onClick }) {
  const [hovered, setHovered] = useState(false)

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: '#fff', borderRadius: 'var(--radius)', overflow: 'hidden',
        border: '1.5px solid var(--border)', cursor: 'pointer',
        boxShadow: hovered ? 'var(--shadow-hover)' : 'var(--shadow)',
        transform: hovered ? 'translateY(-4px)' : 'none',
        transition: 'all 0.35s',
      }}
    >
      {/* Cover */}
      <div style={{ position: 'relative', aspectRatio: '4/3', overflow: 'hidden' }}>
        {album.coverImage ? (
          <LazyImage src={album.coverImage} alt={album.clientName} style={{ width: '100%', height: '100%', transform: hovered ? 'scale(1.05)' : 'scale(1)', transition: 'transform 0.6s' }} />
        ) : (
          <div style={{ width: '100%', height: '100%', background: 'linear-gradient(135deg, #e8e4dc, #d4cfc5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontSize: '48px' }}>📷</span>
          </div>
        )}
        {album.isLocked && (
          <div style={{ position: 'absolute', top: '12px', right: '12px', background: 'rgba(16,15,23,0.75)', backdropFilter: 'blur(8px)', borderRadius: '50px', padding: '6px 14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '12px' }}>🔒</span>
            <span style={{ color: '#fff', fontSize: '11px', fontWeight: 500, letterSpacing: '0.05em' }}>Private</span>
          </div>
        )}
        <div style={{ position: 'absolute', top: '12px', left: '12px', background: 'var(--btn-bg)', borderRadius: '50px', padding: '4px 14px' }}>
          <span style={{ fontSize: '12px', fontWeight: 500, color: 'var(--heading)' }}>{album.category}</span>
        </div>
      </div>

      {/* Info */}
      <div style={{ padding: '20px 20px 24px' }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: 600, marginBottom: '8px' }}>{album.clientName}</h3>
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          {album.eventDate && (
            <span style={{ fontSize: '13px', color: 'var(--subtext)' }}>📅 {format(new Date(album.eventDate), 'dd MMM yyyy')}</span>
          )}
          {album.photoCount > 0 && (
            <span style={{ fontSize: '13px', color: 'var(--subtext)' }}>🖼 {album.photoCount} photos</span>
          )}
        </div>
      </div>
    </div>
  )
}
