import { useState, useEffect } from 'react'
import { FiUpload, FiTrash2, FiEdit2, FiArrowUp, FiArrowDown } from 'react-icons/fi'
import AdminLayout from './AdminLayout'
import axios from 'axios'
import toast from 'react-hot-toast'
import { uploadToCloudinary } from '../../utils/cloudinaryUpload'

const IS = { display: 'block', fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--subtext)', marginBottom: '8px' }
const INP = { width: '100%', padding: '12px 14px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-body)', fontSize: '14px', color: 'var(--heading)', outline: 'none', background: 'var(--bg)' }

export default function AdminHeroBanner() {
  const [banners, setBanners] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [form, setForm] = useState({ quote: '', author: '', image: null })
  const [editId, setEditId] = useState(null)

  const fetchBanners = () => axios.get('/api/hero-banners').then(r => setBanners(r.data)).catch(() => {}).finally(() => setLoading(false))
  useEffect(() => { fetchBanners() }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!editId && !form.image) { toast.error('Please select an image.'); return }
    setUploading(true)
    try {
      if (form.image) {
        const signed = await axios.post('/api/admin/media/signature', { kind: 'heroBanner', files: [{ size: form.image.size, type: form.image.type }] })
        const uploaded = await uploadToCloudinary(form.image, signed.data)
        await axios.post('/api/admin/media/commit', { kind: 'heroBanner', id: editId || undefined, quote: form.quote, author: form.author, photos: [{ public_id: uploaded.public_id, secure_url: uploaded.secure_url }] })
      } else if (editId) {
        await axios.put(`/api/hero-banners/${editId}`, { quote: form.quote, author: form.author })
      }
      if (editId) toast.success('Banner updated!')
      else toast.success('Banner added!')
      setForm({ quote: '', author: '', image: null })
      setEditId(null)
      fetchBanners()
    } catch (err) { toast.error(err.response?.data?.message || 'Upload failed.') }
    setUploading(false)
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this banner? The image will also be removed from Cloudinary.')) return
    await axios.delete(`/api/hero-banners/${id}`)
    toast.success('Deleted.')
    fetchBanners()
  }

  const handleReorder = async (id, dir) => {
    await axios.put(`/api/hero-banners/${id}/reorder`, { direction: dir })
    fetchBanners()
  }

  return (
    <AdminLayout title="Hero Banner">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '28px', alignItems: 'start' }}>
        {/* Form */}
        <div style={{ background: '#fff', borderRadius: '16px', padding: '28px', border: '1.5px solid var(--border)' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '22px', marginBottom: '24px' }}>
            {editId ? 'Edit Banner' : 'Add New Banner'}
          </h3>
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '16px' }}>
              <label style={IS}>Photo Quote</label>
              <input value={form.quote} onChange={e => setForm({ ...form, quote: e.target.value })} placeholder="Every love story is beautiful…" style={INP} required />
            </div>
            <div style={{ marginBottom: '16px' }}>
              <label style={IS}>Author / Credit</label>
              <input value={form.author} onChange={e => setForm({ ...form, author: e.target.value })} placeholder="Magic Arts" style={INP} />
            </div>
            <div style={{ marginBottom: '24px' }}>
              <label style={IS}>Upload Image {!editId && '*'}</label>
              <input type="file" accept="image/*" onChange={e => setForm({ ...form, image: e.target.files[0] })}
                style={{ ...INP, border: '1.5px dashed var(--border)', cursor: 'pointer' }} />
              {form.image && <p style={{ fontSize: '12px', color: 'var(--subtext)', marginTop: '6px' }}>{form.image.name}</p>}
              <p style={{ fontSize: '11px', color: 'var(--subtext)', marginTop: '6px' }}>Recommended: 1920×1080px landscape JPG</p>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="submit" disabled={uploading} className="btn-primary" style={{ flex: 1, justifyContent: 'center', gap: '8px' }}>
                <FiUpload size={14} /> {uploading ? 'Uploading…' : editId ? 'Update Banner' : 'Add Banner'}
              </button>
              {editId && (
                <button type="button" onClick={() => { setEditId(null); setForm({ quote: '', author: '', image: null }) }}
                  className="btn-outline" style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
              )}
            </div>
          </form>
        </div>

        {/* List */}
        <div>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '22px', marginBottom: '20px' }}>
            Current Banners ({banners.length})
          </h3>
          {loading ? <p style={{ color: 'var(--subtext)' }}>Loading…</p> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {banners.map((b, i) => (
                <div key={b._id} style={{ background: '#fff', borderRadius: '12px', overflow: 'hidden', border: '1.5px solid var(--border)', display: 'flex' }}>
                  <div style={{ width: '130px', flexShrink: 0, position: 'relative' }}>
                    <img src={b.imageUrl} alt={b.quote} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <div style={{ position: 'absolute', top: '8px', left: '8px', background: 'rgba(0,0,0,0.65)', color: '#fff', borderRadius: '50%', width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 700 }}>
                      {i + 1}
                    </div>
                  </div>
                  <div style={{ padding: '16px', flex: 1, minWidth: 0 }}>
                    <p style={{ fontFamily: 'var(--font-display)', fontSize: '14px', fontStyle: 'italic', color: 'var(--heading)', marginBottom: '5px', lineHeight: 1.4, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>"{b.quote}"</p>
                    {b.author && <p style={{ fontSize: '12px', color: 'var(--subtext)' }}>— {b.author}</p>}
                    <div style={{ display: 'flex', gap: '6px', marginTop: '12px', flexWrap: 'wrap' }}>
                      <IconBtn icon={<FiEdit2 size={13} />} label="Edit" onClick={() => { setEditId(b._id); setForm({ quote: b.quote, author: b.author || '', image: null }) }} />
                      <IconBtn icon={<FiTrash2 size={13} />} label="Delete" onClick={() => handleDelete(b._id)} danger />
                      {i > 0 && <IconBtn icon={<FiArrowUp size={13} />} label="Up" onClick={() => handleReorder(b._id, 'up')} />}
                      {i < banners.length - 1 && <IconBtn icon={<FiArrowDown size={13} />} label="Down" onClick={() => handleReorder(b._id, 'down')} />}
                    </div>
                  </div>
                </div>
              ))}
              {banners.length === 0 && <p style={{ color: 'var(--subtext)', fontSize: '14px' }}>No banners yet. Add one using the form.</p>}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}

function IconBtn({ icon, label, onClick, danger }) {
  return (
    <button onClick={onClick} style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '5px 12px', border: `1.5px solid ${danger ? '#f5a5a5' : 'var(--border)'}`, borderRadius: '50px', background: 'none', cursor: 'pointer', fontSize: '12px', fontFamily: 'var(--font-body)', color: danger ? '#c0392b' : 'var(--heading)', transition: 'all 0.2s' }}
    onMouseEnter={e => e.currentTarget.style.background = danger ? '#fff5f5' : 'var(--bg)'}
    onMouseLeave={e => e.currentTarget.style.background = 'none'}>
      {icon} {label}
    </button>
  )
}
