import { useState, useEffect } from 'react'
import { FiUpload, FiEye, FiEyeOff, FiTrash2 } from 'react-icons/fi'
import AdminLayout from './AdminLayout'
import axios from 'axios'
import toast from 'react-hot-toast'
import { uploadFilesToCloudinary } from '../../utils/cloudinaryUpload'

const MAX_GLIMPSES = 12   // ← Updated from 10 to 12

export default function AdminGlimpses() {
  const [glimpses, setGlimpses] = useState([])
  const [files, setFiles] = useState([])
  const [uploading, setUploading] = useState(false)

  const visibleCount = glimpses.filter(g => g.visible !== false).length

  const fetchGlimpses = () =>
    axios.get('/api/admin/glimpses').then(r => setGlimpses(r.data)).catch(() => {})

  useEffect(() => { fetchGlimpses() }, [])

  const handleUpload = async (e) => {
    e.preventDefault()
    if (!files.length) { toast.error('Please select images.'); return }
    if (glimpses.length + files.length > MAX_GLIMPSES) {
      toast.error(`Max ${MAX_GLIMPSES} glimpses allowed. Currently ${glimpses.length}, trying to add ${files.length}.`)
      return
    }
    setUploading(true)
    try {
      const selectedFiles = Array.from(files)
      const signed = await axios.post('/api/admin/media/signature', { kind: 'glimpses', files: selectedFiles.map(file => ({ size: file.size, type: file.type })) })
      const uploaded = await uploadFilesToCloudinary(selectedFiles, signed.data, 3)
      await axios.post('/api/admin/media/commit', { kind: 'glimpses', photos: uploaded.map(item => ({ public_id: item.public_id, secure_url: item.secure_url })) })
      toast.success('Glimpses uploaded!')
      setFiles([])
      fetchGlimpses()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed.')
    }
    setUploading(false)
  }

  const handleDelete = async (id) => {
    if (!confirm('Permanently delete this photo from Cloudinary and database?')) return
    await axios.delete(`/api/glimpses/${id}`)
    toast.success('Deleted from Cloudinary and database.')
    fetchGlimpses()
  }

  const toggleVisibility = async (id, currentlyVisible) => {
    try {
      await axios.put(`/api/glimpses/${id}`, { visible: !currentlyVisible })
      toast.success(currentlyVisible ? 'Hidden from homepage.' : 'Now visible on homepage!')
      fetchGlimpses()
    } catch { toast.error('Failed to update.') }
  }

  const hiddenCount = glimpses.filter(g => g.visible === false).length

  return (
    <AdminLayout title="Homepage Glimpses">

      {/* Upload card */}
      <div style={{ background: '#fff', borderRadius: '16px', padding: '28px', border: '1.5px solid var(--border)', marginBottom: '32px' }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '22px', marginBottom: '8px' }}>Upload Glimpse Photos</h3>
        <p style={{ color: 'var(--subtext)', fontSize: '13px', marginBottom: '24px' }}>
          Shown in the <strong>"Glimpses of Our Art"</strong> section on the homepage. Maximum <strong>{MAX_GLIMPSES}</strong> photos.&nbsp;
          <strong style={{ color: glimpses.length >= MAX_GLIMPSES ? '#c0392b' : 'var(--heading)' }}>{glimpses.length}/{MAX_GLIMPSES} uploaded</strong>
          {hiddenCount > 0 && <span style={{ color: '#639bf5', marginLeft: '8px' }}>· {hiddenCount} hidden</span>}
        </p>
        <form onSubmit={handleUpload} style={{ display: 'flex', gap: '16px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <label style={{ display: 'block', fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--subtext)', marginBottom: '8px' }}>
              Select Images (up to {MAX_GLIMPSES - glimpses.length} more)
            </label>
            <input type="file" accept="image/*" multiple onChange={e => setFiles(e.target.files)}
              style={{ width: '100%', padding: '12px', border: '1.5px dashed var(--border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', background: 'var(--bg)', fontFamily: 'var(--font-body)', fontSize: '13px' }} />
          </div>
          <button type="submit" disabled={uploading || glimpses.length >= MAX_GLIMPSES} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FiUpload size={15} />
            {uploading ? 'Uploading…' : 'Upload'}
          </button>
        </form>
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', gap: '24px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <LegendItem color="var(--border)" label="Visible on homepage" />
        <LegendItem color="#639bf5" label="Hidden from homepage" isHidden />
      </div>

      {/* Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '14px' }}>
        {glimpses.map((g, i) => {
          const isHidden = g.visible === false
          return (
            <div key={g._id} style={{ borderRadius: '12px', overflow: 'hidden', border: `2px solid ${isHidden ? '#639bf5' : 'var(--border)'}`, background: '#fff', boxShadow: isHidden ? '0 0 0 3px rgba(99,155,245,0.12)' : 'none', transition: 'all 0.3s' }}>
              <div style={{ position: 'relative', aspectRatio: '1' }}>
                <img src={g.imageUrl} alt="Glimpse" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: isHidden ? 0.5 : 1, filter: isHidden ? 'grayscale(25%) brightness(0.88)' : 'none', transition: 'all 0.4s' }} />
                {/* Order badge */}
                <div style={{ position: 'absolute', top: '8px', left: '8px', background: isHidden ? '#639bf5' : 'rgba(0,0,0,0.6)', color: '#fff', borderRadius: '50%', width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 700 }}>
                  {i + 1}
                </div>
                {/* Hidden badge */}
                {isHidden && (
                  <div style={{ position: 'absolute', top: '8px', right: '8px', background: '#639bf5', color: '#fff', borderRadius: '50px', padding: '3px 9px', fontSize: '10px', fontWeight: 600, letterSpacing: '0.05em' }}>
                    Hidden
                  </div>
                )}
              </div>
              <div style={{ padding: '8px', display: 'flex', gap: '5px' }}>
                <button onClick={() => toggleVisibility(g._id, !isHidden)}
                  title={isHidden ? 'Show on homepage' : 'Hide from homepage'}
                  style={{ flex: 1, padding: '8px 4px', border: `1.5px solid ${isHidden ? '#639bf5' : 'var(--border)'}`, borderRadius: '8px', background: isHidden ? 'rgba(99,155,245,0.08)' : 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', fontSize: '12px', fontFamily: 'var(--font-body)', color: isHidden ? '#2563eb' : 'var(--heading)', fontWeight: isHidden ? 600 : 400, transition: 'all 0.3s' }}>
                  {isHidden ? <FiEye size={13} /> : <FiEyeOff size={13} />}
                  {isHidden ? 'Show' : 'Hide'}
                </button>
                <button onClick={() => handleDelete(g._id)}
                  title="Delete permanently"
                  style={{ flex: 1, padding: '8px 4px', border: '1.5px solid #f5a5a5', borderRadius: '8px', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', fontSize: '12px', fontFamily: 'var(--font-body)', color: '#c0392b', transition: 'all 0.3s' }}>
                  <FiTrash2 size={13} /> Delete
                </button>
              </div>
            </div>
          )
        })}
        {glimpses.length === 0 && (
          <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '48px', color: 'var(--subtext)' }}>
            <FiUpload size={40} style={{ display: 'block', margin: '0 auto 12px', opacity: 0.25 }} />
            <p>No glimpse photos uploaded yet.</p>
          </div>
        )}
      </div>
    </AdminLayout>
  )
}

function LegendItem({ color, label, isHidden }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <div style={{ width: '16px', height: '16px', borderRadius: '4px', background: isHidden ? 'rgba(99,155,245,0.2)' : '#fff', border: `2px solid ${color}` }} />
      <span style={{ fontSize: '13px', color: 'var(--subtext)' }}>{label}</span>
    </div>
  )
}
