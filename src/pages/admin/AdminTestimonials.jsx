import { useState, useEffect } from 'react'
import { FiEdit2, FiTrash2, FiPlusCircle } from 'react-icons/fi'
import AdminLayout from './AdminLayout'
import axios from 'axios'
import toast from 'react-hot-toast'

const IS = { display: 'block', fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--subtext)', marginBottom: '8px' }
const INP = { width: '100%', padding: '11px 13px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-body)', fontSize: '14px', color: 'var(--heading)', outline: 'none', background: 'var(--bg)' }

export default function AdminTestimonials() {
  const [testimonials, setTestimonials] = useState([])
  const [form, setForm]   = useState({ name: '', category: '', text: '', rating: 5 })
  const [editId, setEditId] = useState(null)

  const fetch = () => axios.get('/api/testimonials').then(r => setTestimonials(r.data)).catch(() => {})
  useEffect(() => { fetch() }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editId) {
        await axios.put(`/api/testimonials/${editId}`, form)
        toast.success('Updated!')
      } else {
        await axios.post('/api/testimonials', form)
        toast.success('Testimonial added!')
      }
      setForm({ name: '', category: '', text: '', rating: 5 })
      setEditId(null)
      fetch()
    } catch { toast.error('Error saving.') }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this testimonial?')) return
    await axios.delete(`/api/testimonials/${id}`)
    toast.success('Deleted.')
    fetch()
  }

  return (
    <AdminLayout title="Testimonials">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', alignItems: 'start' }}>
        {/* Form */}
        <div style={{ background: '#fff', borderRadius: '16px', padding: '28px', border: '1.5px solid var(--border)' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '22px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FiPlusCircle size={20} color="var(--btn-bg)" />
            {editId ? 'Edit Testimonial' : 'Add Testimonial'}
          </h3>
          <form onSubmit={handleSubmit}>
            {[
              { label: 'Client Name *', key: 'name', placeholder: 'Priya & Rahul' },
              { label: 'Category', key: 'category', placeholder: 'Wedding' },
            ].map(f => (
              <div key={f.key} style={{ marginBottom: '16px' }}>
                <label style={IS}>{f.label}</label>
                <input value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} placeholder={f.placeholder} style={INP} required={f.label.includes('*')} />
              </div>
            ))}
            <div style={{ marginBottom: '16px' }}>
              <label style={IS}>Testimonial *</label>
              <textarea value={form.text} onChange={e => setForm({ ...form, text: e.target.value })} placeholder="Their beautiful review…" required style={{ ...INP, resize: 'vertical', minHeight: '100px' }} />
            </div>
            <div style={{ marginBottom: '24px' }}>
              <label style={IS}>Rating</label>
              <select value={form.rating} onChange={e => setForm({ ...form, rating: Number(e.target.value) })} style={INP}>
                {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{'★'.repeat(n)} ({n}/5)</option>)}
              </select>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="submit" className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                {editId ? 'Update' : '+ Add'}
              </button>
              {editId && (
                <button type="button" onClick={() => { setEditId(null); setForm({ name: '', category: '', text: '', rating: 5 }) }}
                  className="btn-outline" style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
              )}
            </div>
          </form>
        </div>

        {/* List */}
        <div>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '22px', marginBottom: '20px' }}>All Testimonials ({testimonials.length})</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {testimonials.map(t => (
              <div key={t._id} style={{ background: '#fff', borderRadius: '12px', padding: '18px 20px', border: '1.5px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', gap: '10px' }}>
                  <div>
                    <span style={{ fontWeight: 600, fontSize: '15px', fontFamily: 'var(--font-display)' }}>{t.name}</span>
                    {t.category && <span style={{ fontSize: '12px', color: 'var(--subtext)', marginLeft: '10px' }}>{t.category}</span>}
                  </div>
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexShrink: 0 }}>
                    <span style={{ color: '#f5c842', fontSize: '13px', letterSpacing: '1px' }}>{'★'.repeat(t.rating)}</span>
                    <button onClick={() => { setEditId(t._id); setForm({ name: t.name, category: t.category || '', text: t.text, rating: t.rating }) }}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'none', border: '1.5px solid var(--border)', borderRadius: '50px', padding: '4px 10px', cursor: 'pointer', fontSize: '12px', fontFamily: 'var(--font-body)', color: 'var(--heading)' }}>
                      <FiEdit2 size={12} /> Edit
                    </button>
                    <button onClick={() => handleDelete(t._id)}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'none', border: '1.5px solid #f5a5a5', borderRadius: '50px', padding: '4px 10px', cursor: 'pointer', fontSize: '12px', fontFamily: 'var(--font-body)', color: '#c0392b' }}>
                      <FiTrash2 size={12} /> Delete
                    </button>
                  </div>
                </div>
                <p style={{ color: 'var(--subtext)', fontSize: '14px', fontStyle: 'italic', lineHeight: 1.75 }}>"{t.text}"</p>
              </div>
            ))}
            {testimonials.length === 0 && <p style={{ color: 'var(--subtext)', fontSize: '14px' }}>No testimonials yet.</p>}
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
