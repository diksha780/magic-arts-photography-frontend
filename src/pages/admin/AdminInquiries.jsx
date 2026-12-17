import { useState, useEffect } from 'react'
import { FiTrash2, FiSave, FiMail } from 'react-icons/fi'
import AdminLayout from './AdminLayout'
import axios from 'axios'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

const STATUS_COLORS = {
  pending:   { bg: '#fef9ec', text: '#b8860b', border: '#f5d35e' },
  confirmed: { bg: '#edf9f0', text: '#1e7e34', border: '#7fd89a' },
  ongoing:   { bg: '#eef4ff', text: '#2c5fa8', border: '#90b3e8' },
  completed: { bg: '#f0f0f0', text: '#555',    border: '#ccc' },
  cancelled: { bg: '#fef0f0', text: '#c0392b', border: '#f5a5a5' },
}

export default function AdminInquiries() {
  const [inquiries, setInquiries] = useState([])
  const [loading, setLoading]     = useState(true)
  const [selected, setSelected]   = useState(null)
  const [filter, setFilter]       = useState('all')

  const fetchInquiries = () => axios.get('/api/admin/inquiries').then(r => setInquiries(r.data)).catch(() => {}).finally(() => setLoading(false))
  useEffect(() => { fetchInquiries() }, [])

  const updateStatus = async (id, status) => {
    await axios.put(`/api/admin/inquiries/${id}`, { status })
    toast.success('Status updated.')
    fetchInquiries()
    if (selected?._id === id) setSelected({ ...selected, status })
  }

  const deleteInquiry = async (id) => {
    if (!confirm('Delete this inquiry?')) return
    await axios.delete(`/api/admin/inquiries/${id}`)
    toast.success('Deleted.')
    if (selected?._id === id) setSelected(null)
    fetchInquiries()
  }

  const saveNotes = async (id) => {
    const notes = document.getElementById(`notes-${id}`)?.value || ''
    await axios.put(`/api/admin/inquiries/${id}`, { adminNotes: notes })
    toast.success('Notes saved.')
  }

  const filtered = filter === 'all' ? inquiries : inquiries.filter(i => i.status === filter)

  return (
    <AdminLayout title="Inquiries & Bookings">
      {/* Status filter tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
        {['all', 'pending', 'confirmed', 'ongoing', 'completed', 'cancelled'].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{ padding: '7px 16px', borderRadius: '50px', border: '1.5px solid', borderColor: filter === f ? 'var(--btn-bg)' : 'var(--border)', background: filter === f ? 'var(--btn-bg)' : '#fff', color: 'var(--heading)', fontFamily: 'var(--font-body)', fontSize: '13px', fontWeight: filter === f ? 600 : 400, cursor: 'pointer', transition: 'all 0.2s', textTransform: 'capitalize' }}>
            {f} {f !== 'all' && `(${inquiries.filter(i => i.status === f).length})`}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', alignItems: 'start' }}>
        {/* List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '75vh', overflowY: 'auto' }}>
          {loading ? <p style={{ color: 'var(--subtext)' }}>Loading…</p>
          : filtered.length === 0 ? <p style={{ color: 'var(--subtext)', fontSize: '14px' }}>No inquiries found.</p>
          : filtered.map(inq => {
            const sc = STATUS_COLORS[inq.status] || STATUS_COLORS.pending
            return (
              <div key={inq._id} onClick={() => setSelected(inq)}
                style={{ background: '#fff', borderRadius: '12px', padding: '14px 16px', border: `1.5px solid ${selected?._id === inq._id ? 'var(--btn-bg)' : 'var(--border)'}`, cursor: 'pointer', transition: 'all 0.2s' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--heading)', marginBottom: '3px' }}>
                      {inq.name}{inq.partnerName ? ` & ${inq.partnerName}` : ''}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--subtext)' }}>{inq.sessionType} · {inq.phone}</div>
                    {inq.eventDate && <div style={{ fontSize: '12px', color: 'var(--subtext)', marginTop: '2px' }}>{format(new Date(inq.eventDate), 'dd MMM yyyy')}</div>}
                  </div>
                  <span style={{ padding: '3px 10px', borderRadius: '50px', fontSize: '11px', fontWeight: 600, background: sc.bg, color: sc.text, border: `1px solid ${sc.border}`, whiteSpace: 'nowrap', textTransform: 'capitalize' }}>
                    {inq.status}
                  </span>
                </div>
              </div>
            )
          })}
        </div>

        {/* Detail */}
        {selected ? (
          <div style={{ background: '#fff', borderRadius: '16px', padding: '24px', border: '1.5px solid var(--border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '22px' }}>
                {selected.name}{selected.partnerName ? ` & ${selected.partnerName}` : ''}
              </h3>
              <button onClick={() => deleteInquiry(selected._id)}
                style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: '1.5px solid #f5a5a5', borderRadius: '50px', padding: '6px 14px', cursor: 'pointer', color: '#c0392b', fontSize: '13px', fontFamily: 'var(--font-body)' }}>
                <FiTrash2 size={13} /> Delete
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '20px' }}>
              {[
                ['Session Type', selected.sessionType],
                ['Phone', selected.phone],
                ['Email', selected.email],
                ['Event Date', selected.eventDate ? format(new Date(selected.eventDate), 'dd MMM yyyy') : '—'],
                ['Venue', selected.venue || '—'],
                ['Budget', selected.budget || '—'],
                ['Heard Via', selected.howFound || '—'],
                ['Submitted', format(new Date(selected.createdAt), 'dd MMM yyyy, hh:mm a')],
              ].map(([label, value]) => (
                <div key={label}>
                  <div style={{ fontSize: '10px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--subtext)', marginBottom: '3px' }}>{label}</div>
                  <div style={{ fontSize: '14px', color: 'var(--heading)', fontWeight: 500 }}>{value}</div>
                </div>
              ))}
            </div>

            {selected.message && (
              <div style={{ background: 'var(--bg)', borderRadius: '10px', padding: '14px 16px', marginBottom: '18px', border: '1.5px solid var(--border)' }}>
                <div style={{ fontSize: '10px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--subtext)', marginBottom: '7px' }}>Message</div>
                <p style={{ fontSize: '14px', lineHeight: 1.7, color: 'var(--heading)' }}>{selected.message}</p>
              </div>
            )}

            {/* Status update */}
            <div style={{ marginBottom: '18px' }}>
              <div style={{ fontSize: '10px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--subtext)', marginBottom: '10px' }}>Update Status</div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {Object.entries(STATUS_COLORS).map(([s, sc]) => (
                  <button key={s} onClick={() => updateStatus(selected._id, s)} style={{ padding: '5px 12px', borderRadius: '50px', border: `1.5px solid ${sc.border}`, background: selected.status === s ? sc.bg : '#fff', color: sc.text, cursor: 'pointer', fontFamily: 'var(--font-body)', fontSize: '12px', fontWeight: selected.status === s ? 700 : 400, textTransform: 'capitalize' }}>
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Admin notes */}
            <div>
              <div style={{ fontSize: '10px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--subtext)', marginBottom: '8px' }}>Admin Notes</div>
              <textarea id={`notes-${selected._id}`} defaultValue={selected.adminNotes || ''}
                placeholder="Add private notes about this inquiry…"
                style={{ width: '100%', padding: '12px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-body)', fontSize: '13px', resize: 'vertical', minHeight: '90px', outline: 'none', background: 'var(--bg)' }} />
              <button onClick={() => saveNotes(selected._id)} className="btn-primary" style={{ marginTop: '10px', padding: '10px 22px', gap: '7px' }}>
                <FiSave size={14} /> Save Notes
              </button>
            </div>
          </div>
        ) : (
          <div style={{ background: '#fff', borderRadius: '16px', padding: '48px', border: '1.5px solid var(--border)', textAlign: 'center' }}>
            <FiMail size={40} color="var(--subtext)" style={{ display: 'block', margin: '0 auto 16px', opacity: 0.25 }} />
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '22px' }}>Select an Inquiry</h3>
            <p style={{ color: 'var(--subtext)', fontSize: '14px', marginTop: '8px' }}>Click an inquiry to view details and manage its status.</p>
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
