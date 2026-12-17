import { useCallback, useEffect, useRef, useState } from 'react'
import AdminLayout from './AdminLayout'
import axios from 'axios'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

const IS = { display: 'block', fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--subtext)', marginBottom: '8px' }
const INP = { width: '100%', padding: '11px 13px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-body)', fontSize: '14px', color: 'var(--heading)', outline: 'none', background: 'var(--bg)' }
const CATEGORIES = ['Wedding', 'Pre-Wedding', 'Engagement', 'Reception', 'Baby Shower', 'Birthday', 'Maternity', 'Destination', 'Other']
const PAGE_SIZE = 50
const UPLOAD_LIMIT = 200
const UPLOAD_CONCURRENCY = 5
const GENERAL = 'general'

// Deliberately uses XMLHttpRequest rather than the shared axios instance:
// the shared instance carries the admin Bearer token and must never send it to Cloudinary.
function uploadToCloudinary(file, signature, onProgress) {
  return new Promise((resolve, reject) => {
    const body = new FormData()
    body.append('file', file)
    body.append('api_key', signature.apiKey)
    body.append('timestamp', signature.timestamp)
    body.append('signature', signature.signature)
    body.append('folder', signature.folder)
    body.append('transformation', signature.transformation)

    const xhr = new XMLHttpRequest()
    xhr.open('POST', `https://api.cloudinary.com/v1_1/${signature.cloudName}/image/upload`)
    xhr.upload.onprogress = event => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100))
    }
    xhr.onload = () => {
      let result
      try { result = JSON.parse(xhr.responseText) } catch { return reject(new Error('Cloudinary returned an unreadable response.')) }
      if (xhr.status >= 200 && xhr.status < 300) resolve(result)
      else reject(new Error(result.error?.message || 'Cloudinary upload failed.'))
    }
    xhr.onerror = () => reject(new Error('Network error while uploading to Cloudinary.'))
    xhr.onabort = () => reject(new Error('Upload cancelled.'))
    xhr.send(body)
  })
}

async function runPool(items, concurrency, worker) {
  let cursor = 0
  const workers = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (true) {
      const index = cursor++
      if (index >= items.length) return
      await worker(items[index], index)
    }
  })
  await Promise.all(workers)
}

export default function AdminClientAlbums() {
  const [albums, setAlbums] = useState([])
  const [selected, setSelected] = useState(null)
  const [events, setEvents] = useState([])
  const [generalCount, setGeneralCount] = useState(0)
  const [photos, setPhotos] = useState([])
  const [tab, setTab] = useState('events')
  const [activeScope, setActiveScope] = useState(null)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [albumForm, setAlbumForm] = useState({ clientName: '', category: '', eventDate: '', isLocked: true, clientPassword: '', guestPassword: '', coverImage: null })
  const [eventForm, setEventForm] = useState({ name: '', description: '' })
  const [uploadEvent, setUploadEvent] = useState('')
  const [uploadQueue, setUploadQueue] = useState([])
  const [uploading, setUploading] = useState(false)
  const [passwordForm, setPasswordForm] = useState({ clientPassword: '', guestPassword: '', isLocked: true, guestPasswordExpiry: '', clearGuestPassword: false })
  const [showPasswords, setShowPasswords] = useState({ client: true, guest: true })
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalPhotos, setTotalPhotos] = useState(0)
  const [searchText, setSearchText] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedPhotoIds, setSelectedPhotoIds] = useState([])
  const [targetEventId, setTargetEventId] = useState('')
  const [busy, setBusy] = useState(false)
  const [previewPhoto, setPreviewPhoto] = useState(null)
  const [draggedPhotoId, setDraggedPhotoId] = useState(null)
  const lastSelectedRef = useRef(null)

  const fetchAlbums = useCallback(() => axios.get('/api/admin/client-albums')
    .then(response => setAlbums(response.data || []))
    .catch(() => toast.error('Could not load client albums.')), [])

  const fetchEvents = useCallback(async (albumId) => {
    const response = await axios.get(`/api/admin/client-albums/${albumId}/events`)
    setEvents(response.data.events || [])
    setGeneralCount(response.data.generalPhotoCount || 0)
  }, [])

  const fetchPhotos = useCallback(async (albumId, scope, nextPage = 1, query = '') => {
    if (!albumId || !scope) return
    const params = { page: nextPage, limit: PAGE_SIZE }
    if (scope === GENERAL) params.scope = 'general'
    else params.eventId = scope
    if (query) params.q = query
    const response = await axios.get(`/api/admin/client-albums/${albumId}/photos`, { params })
    setPhotos(response.data.photos || [])
    setPage(response.data.page || nextPage)
    setTotalPages(response.data.totalPages || 1)
    setTotalPhotos(response.data.total || 0)
  }, [])

  useEffect(() => { fetchAlbums() }, [fetchAlbums])

  useEffect(() => {
    if (!selected?._id) return
    let cancelled = false
    Promise.all([
      axios.get(`/api/admin/client-albums/${selected._id}/events`),
    ]).then(([response]) => {
      if (cancelled) return
      setEvents(response.data.events || [])
      setGeneralCount(response.data.generalPhotoCount || 0)
    }).catch(() => toast.error('Could not load events.'))
    setPhotos([])
    setActiveScope(null)
    setSelectedPhotoIds([])
    setTab('events')
    setUploadEvent('')
    setPasswordForm({ clientPassword: selected.clientPassword || '', guestPassword: selected.guestPassword || '', isLocked: Boolean(selected.isLocked), guestPasswordExpiry: selected.guestPasswordExpiry ? new Date(selected.guestPasswordExpiry).toISOString().slice(0, 10) : '', clearGuestPassword: false })
    return () => { cancelled = true }
  }, [selected?._id])

  useEffect(() => {
    if (!previewPhoto) return
    const onKeyDown = event => {
      if (event.key === 'Escape') setPreviewPhoto(null)
      if (event.key === 'ArrowLeft') movePreview(-1)
      if (event.key === 'ArrowRight') movePreview(1)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [previewPhoto, photos])

  const openPhotoSection = async (scope) => {
    if (uploading) return
    const unfinished = uploadQueue.some(item => ['queued', 'failed', 'uploaded'].includes(item.status))
    if (unfinished && activeScope && activeScope !== scope) { toast.error('Finish or clear the current upload queue before switching photo sections.'); return }
    setActiveScope(scope)
    const scopeEvent = events.find(eventItem => eventItem._id === scope)
    setUploadEvent(scope === GENERAL || scopeEvent?.isArchived ? '' : scope)
    setTab('photos')
    setPage(1)
    setSearchText('')
    setSearchQuery('')
    setSelectedPhotoIds([])
    setTargetEventId('')
    lastSelectedRef.current = null
    try { await fetchPhotos(selected._id, scope, 1, '') }
    catch { toast.error('Could not load photos for this section.') }
  }

  const refreshCurrentPhotos = async (nextPage = page, query = searchQuery) => {
    if (!selected?._id || !activeScope) return
    await Promise.all([fetchPhotos(selected._id, activeScope, nextPage, query), fetchEvents(selected._id)])
  }

  const handleSelectAlbum = (album) => {
    if (uploading) { toast.error('Wait for the current upload batch to finish.'); return }
    const unfinished = uploadQueue.some(item => ['queued', 'failed', 'uploaded'].includes(item.status))
    if (unfinished) { toast.error('Finish or clear the current upload queue before switching albums.'); return }
    setUploadQueue([])
    setSelected(album)
  }

  const handleCreateAlbum = async (event) => {
    event.preventDefault()
    try {
      let uploaded = null
      if (albumForm.coverImage) {
        const signed = await axios.post('/api/admin/media/signature', { kind: 'clientAlbum', files: [{ size: albumForm.coverImage.size, type: albumForm.coverImage.type }] })
        uploaded = await uploadToCloudinary(albumForm.coverImage, signed.data)
      }
      const { coverImage, ...fields } = albumForm
      await axios.post('/api/admin/media/commit', { kind: 'clientAlbum', ...fields, photos: uploaded ? [{ public_id: uploaded.public_id, secure_url: uploaded.secure_url }] : [] })
      toast.success('Client album created!')
      setAlbumForm({ clientName: '', category: '', eventDate: '', isLocked: true, clientPassword: '', guestPassword: '', coverImage: null })
      setShowCreateForm(false)
      fetchAlbums()
    } catch (error) { toast.error(error.response?.data?.message || 'Error creating album.') }
  }

  const handleUpdatePasswords = async () => {
    if (!selected) return
    const payload = { isLocked: passwordForm.isLocked }
    // Existing plaintext passwords are prefilled and saved as-is. For old
    // bcrypt-only records the original value cannot be recovered; a new value
    // is sent only if the admin enters one.
    if (passwordForm.clientPassword.trim() || !selected.clientPasswordNeedsReset) payload.clientPassword = passwordForm.clientPassword
    if (passwordForm.guestPassword.trim() || !selected.guestPasswordNeedsReset) payload.guestPassword = passwordForm.guestPassword
    if (passwordForm.guestPasswordExpiry) payload.guestPasswordExpiry = passwordForm.guestPasswordExpiry
    else payload.guestPasswordExpiry = ''
    if (passwordForm.clearGuestPassword) payload.clearGuestPassword = true
    try {
      const response = await axios.put(`/api/admin/client-albums/${selected._id}`, payload)
      setSelected(response.data)
      setPasswordForm({ clientPassword: response.data.clientPassword || '', guestPassword: response.data.guestPassword || '', isLocked: Boolean(response.data.isLocked), guestPasswordExpiry: response.data.guestPasswordExpiry ? new Date(response.data.guestPasswordExpiry).toISOString().slice(0, 10) : '', clearGuestPassword: false })
      toast.success('Album access settings updated.')
      fetchAlbums()
    } catch (error) { toast.error(error.response?.data?.message || 'Password update failed.') }
  }

  const handleDeleteAlbum = async (albumId) => {
    if (selected?._id === albumId && (uploading || uploadQueue.some(item => ['queued', 'failed', 'uploaded'].includes(item.status)))) { toast.error('Finish or clear the current upload queue before deleting this album.'); return }
    if (!window.confirm('Permanently delete this album, its events and all its Cloudinary photos? This cannot be undone.')) return
    try {
      await axios.delete(`/api/admin/client-albums/${albumId}`)
      toast.success('Album and its photos deleted.')
      if (selected?._id === albumId) { setSelected(null); setUploadQueue([]) }
      fetchAlbums()
    } catch (error) { toast.error(error.response?.data?.message || 'Album deletion failed. Existing records were retained if Cloudinary deletion failed.') }
  }

  const handleCreateEvent = async (event) => {
    event.preventDefault()
    if (!selected) return
    try {
      await axios.post(`/api/admin/client-albums/${selected._id}/events`, eventForm)
      toast.success('Event created!')
      setEventForm({ name: '', description: '' })
      await fetchEvents(selected._id)
    } catch (error) { toast.error(error.response?.data?.message || 'Could not create event.') }
  }

  const handleRenameEvent = async (eventItem) => {
    const name = window.prompt('Enter the new event name:', eventItem.name)
    if (!name?.trim() || name.trim() === eventItem.name) return
    try {
      await axios.patch(`/api/admin/client-albums/${selected._id}/events/${eventItem._id}`, { name: name.trim() })
      await fetchEvents(selected._id)
      toast.success('Event renamed.')
    } catch (error) { toast.error(error.response?.data?.message || 'Could not rename event.') }
  }

  const handleArchiveEvent = async (eventItem) => {
    const next = !eventItem.isArchived
    if (!window.confirm(next ? `Archive “${eventItem.name}”? Clients will no longer see this event.` : `Restore “${eventItem.name}” for clients?`)) return
    try {
      await axios.patch(`/api/admin/client-albums/${selected._id}/events/${eventItem._id}`, { isArchived: next })
      if (next && targetEventId === eventItem._id) setTargetEventId('')
      await fetchEvents(selected._id)
      toast.success(next ? 'Event archived.' : 'Event restored.')
    } catch (error) { toast.error(error.response?.data?.message || 'Could not update event.') }
  }

  const handleDeleteEvent = async (eventItem, mode) => {
    const message = mode === 'delete-photos'
      ? `Permanently delete “${eventItem.name}” AND all ${eventItem.photoCount || 0} photos from Cloudinary?`
      : `Delete “${eventItem.name}” and move its ${eventItem.photoCount || 0} photos to General Photos?`
    if (!window.confirm(message)) return
    try {
      await axios.delete(`/api/admin/client-albums/${selected._id}/events/${eventItem._id}`, { params: { mode } })
      if (targetEventId === eventItem._id) setTargetEventId('')
      if (activeScope === eventItem._id) {
        setSelectedPhotoIds([])
        setActiveScope(GENERAL)
        setUploadEvent('')
        setSearchText('')
        setSearchQuery('')
        setTargetEventId('')
        await fetchPhotos(selected._id, GENERAL, 1, '')
      }
      await fetchEvents(selected._id)
      toast.success(mode === 'delete-photos' ? 'Event and photos permanently deleted.' : 'Event deleted; photos moved to General Photos.')
    } catch (error) { toast.error(error.response?.data?.message || 'Could not delete event.') }
  }

  const handleChooseFiles = (fileList) => {
    const incoming = Array.from(fileList || [])
    const valid = incoming.filter(file => file.type.startsWith('image/') && file.size <= 30 * 1024 * 1024)
    const rejected = incoming.length - valid.length
    if (rejected) toast.error(`${rejected} file(s) skipped. Only images up to 30 MB are accepted.`)
    setUploadQueue(current => {
      const seenKeys = new Set(current.map(item => `${item.file.name}-${item.file.size}-${item.file.lastModified}`))
      const unique = valid.filter(file => {
        const key = `${file.name}-${file.size}-${file.lastModified}`
        if (seenKeys.has(key)) return false
        seenKeys.add(key)
        return true
      })
      if (current.length + unique.length > UPLOAD_LIMIT) {
        toast.error(`A maximum of ${UPLOAD_LIMIT} photos can be queued in one batch.`)
        return current
      }
      return [...current, ...unique.map((file, index) => ({
        id: `${file.name}-${file.size}-${file.lastModified}-${Date.now()}-${index}`,
        file, status: 'queued', progress: 0, result: null, error: '',
      }))]
    })
  }

  const updateQueueItem = (id, changes) => setUploadQueue(current => current.map(item => item.id === id ? { ...item, ...changes } : item))

  const handleUploadPhotos = async (event) => {
    event.preventDefault()
    if (!selected || !uploadQueue.length) { toast.error('Select photos first.'); return }
    const target = uploadEvent || null
    const pending = uploadQueue.filter(item => item.status === 'queued' || item.status === 'failed')
    const alreadyUploaded = uploadQueue.filter(item => item.status === 'uploaded')
    if (!pending.length && !alreadyUploaded.length) { toast.error('There are no pending photos to upload.'); return }
    setUploading(true)
    try {
      let signature = null
      const successfulUploads = []
      if (pending.length) {
        const response = await axios.post(`/api/admin/client-albums/${selected._id}/photos/signature`, { eventId: target, files: pending.map(item => ({ size: item.file.size, type: item.file.type })) })
        signature = response.data
      }
      await runPool(pending, UPLOAD_CONCURRENCY, async item => {
        updateQueueItem(item.id, { status: 'uploading', progress: 0, error: '' })
        try {
          const result = await uploadToCloudinary(item.file, signature, progress => updateQueueItem(item.id, { progress }))
          successfulUploads.push({ id: item.id, result, targetEventId: target })
          updateQueueItem(item.id, { status: 'uploaded', progress: 100, result, targetEventId: target, error: '' })
        } catch (error) {
          updateQueueItem(item.id, { status: 'failed', error: error.message || 'Upload failed.' })
        }
      })
      // Preserve assets uploaded in an earlier attempt if the MongoDB commit failed.
      const toCommit = [
        ...alreadyUploaded.filter(item => item.result).map(item => ({ id: item.id, result: item.result, targetEventId: item.targetEventId ?? target })),
        ...successfulUploads,
      ]
      if (toCommit.length) {
        const groups = new Map()
        toCommit.forEach(item => {
          const key = item.targetEventId || ''
          if (!groups.has(key)) groups.set(key, [])
          groups.get(key).push(item)
        })
        let savedCount = 0
        for (const [eventId, group] of groups) {
          await axios.post(`/api/admin/client-albums/${selected._id}/photos/commit`, {
            eventId: eventId || null,
            photos: group.map(item => ({ public_id: item.result.public_id, secure_url: item.result.secure_url })),
          })
          const savedIds = new Set(group.map(item => item.id))
          savedCount += savedIds.size
          setUploadQueue(current => current.map(item => savedIds.has(item.id) ? { ...item, status: 'saved' } : item))
        }
        toast.success(`${savedCount} photo(s) uploaded and saved.`)
        await refreshCurrentPhotos(1, searchQuery)
      }
      const failedCount = pending.length - successfulUploads.length
      if (failedCount) toast.error(`${failedCount} photo(s) failed. Use Retry to upload only failed files.`)
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || 'Upload could not be completed.')
    } finally { setUploading(false) }
  }

  const handleRemoveQueueItem = (id) => {
    const item = uploadQueue.find(entry => entry.id === id)
    if (item?.status === 'uploaded' && !window.confirm('This image is uploaded to Cloudinary but not yet saved to the album. Remove its retry information?')) return
    setUploadQueue(current => current.filter(entry => entry.id !== id))
  }
  const handleClearQueue = () => {
    const uncommitted = uploadQueue.filter(item => item.status === 'uploaded').length
    if (uncommitted && !window.confirm(`${uncommitted} photo(s) are uploaded to Cloudinary but not yet saved in the album. Clear their retry information anyway?`)) return
    setUploadQueue([])
  }

  const handlePhotoSelection = (photoId, checked, shiftKey = false) => {
    if (shiftKey && lastSelectedRef.current) {
      const start = photos.findIndex(photo => photo._id === lastSelectedRef.current)
      const end = photos.findIndex(photo => photo._id === photoId)
      if (start >= 0 && end >= 0) {
        const rangeIds = photos.slice(Math.min(start, end), Math.max(start, end) + 1).map(photo => photo._id)
        setSelectedPhotoIds(current => checked ? [...new Set([...current, ...rangeIds])] : current.filter(id => !rangeIds.includes(id)))
        lastSelectedRef.current = photoId
        return
      }
    }
    setSelectedPhotoIds(current => checked ? [...new Set([...current, photoId])] : current.filter(id => id !== photoId))
    lastSelectedRef.current = photoId
  }

  const selectAllCurrentPage = (checked) => {
    const ids = photos.map(photo => photo._id)
    setSelectedPhotoIds(current => checked ? [...new Set([...current, ...ids])] : current.filter(id => !ids.includes(id)))
  }

  const selectAllInSection = async () => {
    if (!selected || !activeScope) return
    const params = activeScope === GENERAL ? { scope: 'general' } : { eventId: activeScope }
    if (searchQuery) params.q = searchQuery
    try {
      const response = await axios.get(`/api/admin/client-albums/${selected._id}/photos/ids`, { params })
      setSelectedPhotoIds(current => [...new Set([...current, ...(response.data.photoIds || [])])])
      toast.success(`${response.data.total || 0} photo(s) from this section selected.`)
    } catch (error) { toast.error(error.response?.data?.message || 'Could not select all photos in this section.') }
  }

  const handleBulkDelete = async () => {
    if (!selectedPhotoIds.length) return
    if (!window.confirm(`Permanently delete ${selectedPhotoIds.length} selected photo(s) from Cloudinary and this album?`)) return
    setBusy(true)
    const idsToDelete = [...selectedPhotoIds]
    let deletedCount = 0
    try {
      for (let index = 0; index < idsToDelete.length; index += 100) {
        const chunk = idsToDelete.slice(index, index + 100)
        await axios.delete(`/api/admin/client-albums/${selected._id}/photos/bulk`, { data: { photoIds: chunk } })
        deletedCount += chunk.length
        setSelectedPhotoIds(current => current.filter(id => !chunk.includes(id)))
      }
      toast.success(`${deletedCount} photo(s) deleted.`)
    } catch (error) {
      toast.error(`${deletedCount} deleted; remaining photos were kept selected. ${error.response?.data?.message || 'Retry the remaining selection.'}`)
    } finally {
      await refreshCurrentPhotos(Math.min(page, totalPages), searchQuery).catch(() => {})
      setBusy(false)
    }
  }

  const handleMoveSelected = async () => {
    if (!selectedPhotoIds.length) return
    const destination = targetEventId || null
    if ((destination || GENERAL) === activeScope) { toast.error('Choose a different destination.'); return }
    const destinationName = destination ? events.find(eventItem => eventItem._id === destination)?.name || 'selected event' : 'General Photos'
    if (!window.confirm(`Move ${selectedPhotoIds.length} selected photo(s) to ${destinationName}? Images will not be re-uploaded.`)) return
    setBusy(true)
    const idsToMove = [...selectedPhotoIds]
    let movedCount = 0
    try {
      for (let index = 0; index < idsToMove.length; index += 200) {
        const chunk = idsToMove.slice(index, index + 200)
        await axios.patch(`/api/admin/client-albums/${selected._id}/photos/move`, { photoIds: chunk, targetEventId: destination })
        movedCount += chunk.length
        setSelectedPhotoIds(current => current.filter(id => !chunk.includes(id)))
      }
      toast.success(`${movedCount} photo(s) moved to ${destinationName}.`)
    } catch (error) { toast.error(`${movedCount} moved; remaining photos were kept selected. ${error.response?.data?.message || 'Retry the remaining selection.'}`) }
    finally {
      await refreshCurrentPhotos(1, searchQuery).catch(() => {})
      setBusy(false)
    }
  }

  const handleDeleteOne = async (photoId) => {
    if (!window.confirm('Permanently delete this photo?')) return
    try {
      await axios.delete(`/api/admin/client-albums/${selected._id}/photos/bulk`, { data: { photoIds: [photoId] } })
      setSelectedPhotoIds(current => current.filter(id => id !== photoId))
      await refreshCurrentPhotos(page, searchQuery)
      toast.success('Photo deleted.')
    } catch (error) { toast.error(error.response?.data?.message || 'Could not delete photo.') }
  }

  const toggleVisibility = async (photo) => {
    try {
      await axios.patch(`/api/admin/client-albums/${selected._id}/photos/${photo._id}`, { visible: !photo.visible })
      setPhotos(current => current.map(item => item._id === photo._id ? { ...item, visible: !photo.visible } : item))
      toast.success(photo.visible ? 'Photo hidden from client view.' : 'Photo visible to client.')
    } catch (error) { toast.error(error.response?.data?.message || 'Could not update photo visibility.') }
  }

  const handleReorderPhotos = async (targetPhotoId) => {
    if (!draggedPhotoId || draggedPhotoId === targetPhotoId) return
    const from = photos.findIndex(photo => photo._id === draggedPhotoId)
    const to = photos.findIndex(photo => photo._id === targetPhotoId)
    if (from < 0 || to < 0) return
    const reordered = [...photos]
    const [moved] = reordered.splice(from, 1)
    reordered.splice(to, 0, moved)
    setPhotos(reordered)
    setDraggedPhotoId(null)
    try {
      await axios.patch(`/api/admin/client-albums/${selected._id}/photos/reorder`, {
        photoIds: reordered.map(photo => photo._id),
        startOrder: (page - 1) * PAGE_SIZE,
      })
      toast.success('Photo order updated.')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not save photo order.')
      await refreshCurrentPhotos(page, searchQuery)
    }
  }

  const movePreview = (direction) => {
    if (!previewPhoto) return
    const index = photos.findIndex(photo => photo._id === previewPhoto._id)
    const next = photos[index + direction]
    if (next) setPreviewPhoto(next)
  }

  const allCurrentPageSelected = photos.length > 0 && photos.every(photo => selectedPhotoIds.includes(photo._id))
  const savedQueueCount = uploadQueue.filter(item => item.status === 'saved').length
  const failedQueueCount = uploadQueue.filter(item => item.status === 'failed').length
  const pendingQueueCount = uploadQueue.filter(item => ['queued', 'failed', 'uploaded'].includes(item.status)).length
  const currentScopeName = activeScope === GENERAL ? 'General Photos' : events.find(item => item._id === activeScope)?.name || 'Event Photos'

  return (
    <AdminLayout title="Client Albums">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <p style={{ color: 'var(--subtext)', fontSize: '14px' }}>{albums.length} client albums</p>
        <button onClick={() => setShowCreateForm(!showCreateForm)} className="btn-primary">
          {showCreateForm ? '✕ Cancel' : '+ New Client Album'}
        </button>
      </div>

      {showCreateForm && (
        <div style={{ background: '#fff', borderRadius: '16px', padding: '28px', border: '1.5px solid var(--btn-bg)', marginBottom: '28px' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '22px', marginBottom: '24px' }}>Create New Client Album</h3>
          <form onSubmit={handleCreateAlbum}>
            <div className="admin-form-grid" style={{ marginBottom: '16px' }}>
              <div><label style={IS}>Client Name *</label><input value={albumForm.clientName} onChange={e => setAlbumForm({ ...albumForm, clientName: e.target.value })} placeholder="Priya & Rahul" style={INP} required /></div>
              <div><label style={IS}>Category *</label><select value={albumForm.category} onChange={e => setAlbumForm({ ...albumForm, category: e.target.value })} style={INP} required><option value="">Select…</option>{CATEGORIES.map(category => <option key={category} value={category}>{category}</option>)}</select></div>
            </div>
            <div className="admin-form-grid" style={{ marginBottom: '16px' }}>
              <div><label style={IS}>Event Date</label><input type="date" value={albumForm.eventDate} onChange={e => setAlbumForm({ ...albumForm, eventDate: e.target.value })} style={INP} /></div>
              <div><label style={IS}>Lock Album?</label><select value={String(albumForm.isLocked)} onChange={e => setAlbumForm({ ...albumForm, isLocked: e.target.value === 'true' })} style={INP}><option value="true">🔒 Locked (password required)</option><option value="false">🔓 Public (no password)</option></select></div>
            </div>
            {albumForm.isLocked && <div className="admin-form-grid" style={{ marginBottom: '16px' }}>
              <div><label style={IS}>Client Password *</label><input type="password" autoComplete="new-password" value={albumForm.clientPassword} onChange={e => setAlbumForm({ ...albumForm, clientPassword: e.target.value })} placeholder="Create client password" style={INP} required /><p style={{ fontSize: '11px', color: 'var(--subtext)', marginTop: '4px' }}>This password will be visible in the protected admin panel.</p></div>
              <div><label style={IS}>Guest Password (optional)</label><input type="password" autoComplete="new-password" value={albumForm.guestPassword} onChange={e => setAlbumForm({ ...albumForm, guestPassword: e.target.value })} placeholder="Create guest password" style={INP} /><p style={{ fontSize: '11px', color: 'var(--subtext)', marginTop: '4px' }}>Guests can view but cannot download.</p></div>
            </div>}
            <div style={{ marginBottom: '20px' }}><label style={IS}>Cover Image</label><input type="file" accept="image/*" onChange={e => setAlbumForm({ ...albumForm, coverImage: e.target.files?.[0] || null })} style={{ ...INP, border: '1.5px dashed var(--border)', cursor: 'pointer' }} /></div>
            <button type="submit" className="btn-primary">✓ Create Album</button>
          </form>
        </div>
      )}

      <div className="admin-ca-grid" style={{ alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {albums.map(album => (
            <div key={album._id} onClick={() => handleSelectAlbum(album)} style={{
              background: '#fff', borderRadius: '14px', overflow: 'hidden',
              border: `1.5px solid ${selected?._id === album._id ? 'var(--btn-bg)' : 'var(--border)'}`,
              cursor: 'pointer', transition: 'all 0.25s',
              boxShadow: selected?._id === album._id ? '0 4px 20px rgba(198,158,240,0.25)' : 'none',
            }}>
              <div style={{ display: 'flex', gap: '12px', padding: '14px' }}>
                {album.coverImage && <img src={album.coverImage} alt={album.clientName} loading="lazy" style={{ width: '56px', height: '56px', borderRadius: '10px', objectFit: 'cover', flexShrink: 0 }} />}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '3px' }}><span style={{ fontWeight: 600, fontSize: '15px', color: 'var(--heading)' }}>{album.clientName}</span><span>{album.isLocked ? '🔒' : '🔓'}</span></div>
                  <div style={{ fontSize: '12px', color: 'var(--subtext)' }}>{album.category}</div>
                  {album.eventDate && <div style={{ fontSize: '11px', color: 'var(--subtext)', marginTop: '2px' }}>{format(new Date(album.eventDate), 'dd MMM yyyy')}</div>}
                  <div style={{ fontSize: '11px', color: 'var(--btn-bg)', marginTop: '4px', fontWeight: 600 }}>{album.photoCount || 0} photos</div>
                </div>
                <button onClick={event => { event.stopPropagation(); handleDeleteAlbum(album._id) }} title="Delete album" style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#c0392b', fontSize: '16px', alignSelf: 'flex-start', padding: '4px' }}>🗑</button>
              </div>
            </div>
          ))}
          {albums.length === 0 && <p style={{ color: 'var(--subtext)', fontSize: '14px' }}>No client albums yet.</p>}
        </div>

        {selected ? (
          <div style={{ background: '#fff', borderRadius: '16px', padding: '28px', border: '1.5px solid var(--border)', minWidth: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
              <div><h2 style={{ fontFamily: 'var(--font-display)', fontSize: '26px', marginBottom: '4px' }}>{selected.clientName}</h2><p style={{ color: 'var(--subtext)', fontSize: '13px' }}>{selected.category} · {selected.eventDate ? format(new Date(selected.eventDate), 'dd MMM yyyy') : 'Date not set'}</p></div>
              <div style={{ background: 'var(--bg)', borderRadius: '12px', padding: '14px 18px', border: '1.5px solid var(--border)', width: '100%' }}>
                <div style={{ fontSize: '12px', fontWeight: 600, marginBottom: '10px', color: 'var(--heading)' }}>🔐 Password Manager</div>
                <p style={{ color: 'var(--subtext)', fontSize: '11px', marginBottom: '12px' }}>Current passwords are shown for admin reference. Passwords previously saved only as hashes cannot be recovered; set a new one for those albums.</p>
                {(selected.clientPasswordNeedsReset || selected.guestPasswordNeedsReset) && <p style={{ color: '#a36b16', fontSize: '11px', marginBottom: '10px' }}>Some older password(s) are hashed. Enter a replacement password in the corresponding field and save.</p>}
                <div className="admin-form-grid" style={{ marginBottom: '10px' }}>
                  <div><label style={{ ...IS, fontSize: '10px' }}>Current Client Password</label><div style={{ display: 'flex', gap: '6px' }}><input type={showPasswords.client ? 'text' : 'password'} autoComplete="new-password" value={passwordForm.clientPassword} onChange={e => setPasswordForm({ ...passwordForm, clientPassword: e.target.value })} style={{ ...INP, fontSize: '13px', padding: '8px' }} placeholder={selected.clientPasswordNeedsReset ? 'Old password is hashed — set a new one' : 'Client password'} /><button type="button" onClick={() => setShowPasswords({ ...showPasswords, client: !showPasswords.client })} style={smallButton}>{showPasswords.client ? 'Hide' : 'Show'}</button></div></div>
                  <div><label style={{ ...IS, fontSize: '10px' }}>Current Guest Password</label><div style={{ display: 'flex', gap: '6px' }}><input type={showPasswords.guest ? 'text' : 'password'} autoComplete="new-password" value={passwordForm.guestPassword} onChange={e => setPasswordForm({ ...passwordForm, guestPassword: e.target.value, clearGuestPassword: false })} style={{ ...INP, fontSize: '13px', padding: '8px' }} placeholder={selected.guestPasswordNeedsReset ? 'Old password is hashed — set a new one' : 'Guest password'} /><button type="button" onClick={() => setShowPasswords({ ...showPasswords, guest: !showPasswords.guest })} style={smallButton}>{showPasswords.guest ? 'Hide' : 'Show'}</button></div></div>
                </div>
                <div className="admin-form-grid" style={{ alignItems: 'end', marginBottom: '10px' }}>
                  <div><label style={{ ...IS, fontSize: '10px' }}>Album Access</label><select value={String(passwordForm.isLocked)} onChange={e => setPasswordForm({ ...passwordForm, isLocked: e.target.value === 'true' })} style={{ ...INP, fontSize: '12px', padding: '8px' }}><option value="true">🔒 Locked</option><option value="false">🔓 Unlocked</option></select></div>
                  <div><label style={{ ...IS, fontSize: '10px' }}>Guest Password Expiry (optional)</label><input type="date" value={passwordForm.guestPasswordExpiry} onChange={e => setPasswordForm({ ...passwordForm, guestPasswordExpiry: e.target.value })} style={{ ...INP, fontSize: '12px', padding: '8px' }} /></div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                  <button type="button" onClick={() => setPasswordForm(current => current.clearGuestPassword ? { ...current, clearGuestPassword: false, guestPassword: selected.guestPassword || '' } : { ...current, clearGuestPassword: true, guestPassword: '' })} style={{ ...smallButton, color: '#c0392b', borderColor: '#efc0c0' }}>{passwordForm.clearGuestPassword ? 'Keep guest password' : 'Remove guest password'}</button>
                  <button onClick={handleUpdatePasswords} className="btn-primary" style={{ padding: '7px 16px', fontSize: '12px' }}>Save Access Settings</button>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 0, borderBottom: '1.5px solid var(--border)', marginBottom: '24px' }}>
              {['events', 'photos'].map(item => <button key={item} disabled={uploading || (item === 'events' && uploadQueue.some(entry => ['queued', 'failed', 'uploaded'].includes(entry.status)))} onClick={() => setTab(item)} style={{ padding: '10px 20px', border: 'none', background: 'none', cursor: 'pointer', fontFamily: 'var(--font-body)', fontSize: '14px', fontWeight: tab === item ? 600 : 400, color: tab === item ? 'var(--heading)' : 'var(--subtext)', borderBottom: tab === item ? '2px solid var(--btn-bg)' : '2px solid transparent', textTransform: 'capitalize', marginBottom: '-1.5px' }}>{item === 'events' ? `Events (${events.filter(eventItem => !eventItem.isArchived).length})` : `Photo Manager`}</button>)}
            </div>

            {tab === 'events' && <div>
              <form onSubmit={handleCreateEvent} style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}><input value={eventForm.name} onChange={e => setEventForm({ ...eventForm, name: e.target.value })} placeholder="Event name (e.g. Jaggo, Mehendi, Wedding Day…)" style={{ ...INP, flex: 2, minWidth: '180px' }} required /><button type="submit" className="btn-primary">+ Add Event</button></form>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {events.filter(eventItem => !eventItem.isArchived).map(eventItem => <div key={eventItem._id} onClick={() => openPhotoSection(eventItem._id)} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', background: 'var(--bg)', borderRadius: '10px', border: '1.5px solid var(--border)', cursor: 'pointer', flexWrap: 'wrap' }}>
                  <span style={{ flex: 1, minWidth: '120px', fontWeight: 600, fontSize: '14px' }}>{eventItem.name}</span>
                  <span style={{ fontSize: '12px', color: 'var(--subtext)' }}>{eventItem.photoCount || 0} photos</span>
                  <span style={{ fontSize: '11px', color: 'var(--btn-bg)' }}>Open photos →</span>
                  <button onClick={event => { event.stopPropagation(); handleRenameEvent(eventItem) }} style={smallButton}>Rename</button>
                  <button onClick={event => { event.stopPropagation(); handleArchiveEvent(eventItem) }} style={smallButton}>Archive</button>
                  <button onClick={event => { event.stopPropagation(); handleDeleteEvent(eventItem, 'move-to-general') }} style={{ ...smallButton, color: '#c0392b', borderColor: '#efc0c0' }}>Move photos to General & Delete</button>
                  <button onClick={event => { event.stopPropagation(); handleDeleteEvent(eventItem, 'delete-photos') }} style={{ ...smallButton, color: '#c0392b', borderColor: '#efc0c0' }}>Delete event + photos</button>
                </div>)}
                <div onClick={() => openPhotoSection(GENERAL)} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', background: 'var(--bg)', borderRadius: '10px', border: '1.5px dashed var(--border)', cursor: 'pointer', flexWrap: 'wrap' }}>
                  <span style={{ flex: 1, fontWeight: 600, fontSize: '14px' }}>General Photos</span><span style={{ fontSize: '12px', color: 'var(--subtext)' }}>{generalCount} photos</span><span style={{ fontSize: '11px', color: 'var(--btn-bg)' }}>Photos without an event →</span>
                </div>
              </div>
              {events.some(eventItem => eventItem.isArchived) && <div style={{ marginTop: '20px' }}><h4 style={{ fontSize: '13px', color: 'var(--subtext)', marginBottom: '8px' }}>Archived Events</h4>{events.filter(eventItem => eventItem.isArchived).map(eventItem => <div key={eventItem._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', padding: '10px 12px', background: 'var(--bg)', borderRadius: '8px', marginBottom: '6px', flexWrap: 'wrap' }}><span>{eventItem.name} · {eventItem.photoCount || 0} photos</span><div style={{ display: 'flex', gap: '6px' }}><button onClick={() => openPhotoSection(eventItem._id)} style={smallButton}>Manage Photos</button><button onClick={() => handleArchiveEvent(eventItem)} style={smallButton}>Restore</button></div></div>)}</div>}
              {events.length === 0 && <p style={{ fontSize: '13px', color: 'var(--subtext)' }}>Create an event or upload photos into General Photos.</p>}
            </div>}

            {tab === 'photos' && <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '16px' }}><div><h3 style={{ fontFamily: 'var(--font-display)', fontSize: '21px' }}>{currentScopeName}</h3><p style={{ color: 'var(--subtext)', fontSize: '12px' }}>{totalPhotos} photos · Page {page} of {totalPages}</p></div><button disabled={uploading || uploadQueue.some(item => ['queued', 'failed', 'uploaded'].includes(item.status))} onClick={() => setTab('events')} style={smallButton}>← Back to Events</button></div>

              <div style={{ background: 'var(--bg)', borderRadius: '12px', padding: '20px', marginBottom: '20px', border: '1.5px solid var(--border)' }}>
                <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', marginBottom: '8px' }}>Upload Photos</h4>
                <p style={{ color: 'var(--subtext)', fontSize: '11px', marginBottom: '14px' }}>Select up to 200 images. Files upload directly from your browser to Cloudinary with a maximum of 5 simultaneous uploads; Render handles only signatures and photo records.</p>
                <form onSubmit={handleUploadPhotos} style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
                  <div style={{ flex: 2, minWidth: '180px' }}><label style={IS}>Select Photos (up to 200) *</label><input type="file" accept="image/*" multiple disabled={uploading} onChange={e => { handleChooseFiles(e.target.files); e.target.value = '' }} style={{ ...INP, border: '1.5px dashed var(--border)', cursor: 'pointer' }} /></div>
                  <div style={{ flex: 1, minWidth: '150px' }}><label style={IS}>Upload Into</label><select value={uploadEvent} onChange={e => setUploadEvent(e.target.value)} disabled={uploading} style={INP}><option value="">General Photos</option>{events.filter(eventItem => !eventItem.isArchived).map(eventItem => <option key={eventItem._id} value={eventItem._id}>{eventItem.name}</option>)}</select></div>
                  <button type="submit" disabled={uploading || !pendingQueueCount} className="btn-primary">{uploading ? 'Uploading…' : pendingQueueCount ? `Upload / Retry (${pendingQueueCount})` : 'Upload More Photos'}</button>
                </form>
                {uploadQueue.length > 0 && <div style={{ marginTop: '14px' }}><div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--subtext)', marginBottom: '7px' }}><span>{uploadQueue.length} queued · {savedQueueCount} saved · {failedQueueCount} failed</span><button type="button" onClick={() => !uploading && handleClearQueue()} style={{ ...smallButton, padding: '3px 8px' }}>Clear queue</button></div><div style={{ maxHeight: '160px', overflowY: 'auto', display: 'grid', gap: '6px' }}>{uploadQueue.map(item => <div key={item.id} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 90px 20px', alignItems: 'center', gap: '8px', fontSize: '11px' }}><span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.file.name}</span><span style={{ color: item.status === 'failed' ? '#c0392b' : item.status === 'saved' ? '#23834b' : 'var(--subtext)' }}>{item.status === 'failed' ? 'Failed' : item.status === 'saved' ? 'Saved' : item.status === 'uploaded' ? 'Ready to save' : item.status === 'uploading' ? `${item.progress}%` : 'Queued'}</span><button type="button" disabled={uploading || item.status === 'saved'} onClick={() => handleRemoveQueueItem(item.id)} style={{ border: 0, background: 'none', color: '#c0392b', cursor: 'pointer' }}>×</button>{item.status === 'failed' && <small style={{ gridColumn: '1/-1', color: '#c0392b' }}>{item.error}</small>}<div style={{ gridColumn: '1/-1', height: '3px', background: '#eee', borderRadius: '4px', overflow: 'hidden' }}><div style={{ width: `${item.progress}%`, height: '100%', background: item.status === 'failed' ? '#c0392b' : 'var(--btn-bg)' }} /></div></div>)}</div></div>}
              </div>

              <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '14px' }}><div style={{ flex: '1 1 220px' }}><input value={searchText} onChange={e => setSearchText(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { setSearchQuery(searchText.trim()); setPage(1); fetchPhotos(selected._id, activeScope, 1, searchText.trim()).catch(() => toast.error('Search failed.')) } }} placeholder="Search by photo reference (e.g. MART-C00125)" style={INP} /></div><button onClick={() => { setSearchQuery(searchText.trim()); setPage(1); fetchPhotos(selected._id, activeScope, 1, searchText.trim()).catch(() => toast.error('Search failed.')) }} className="btn-primary">Search</button><button onClick={() => { setSearchText(''); setSearchQuery(''); setPage(1); fetchPhotos(selected._id, activeScope, 1, '').catch(() => {}) }} style={smallButton}>Reset</button></div>

              {selectedPhotoIds.length > 0 && <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '10px', padding: '12px', marginBottom: '14px' }}>
                <strong style={{ fontSize: '13px' }}>{selectedPhotoIds.length} selected</strong>
                <select value={targetEventId} onChange={e => setTargetEventId(e.target.value)} style={{ ...INP, width: 'auto', minWidth: '150px', padding: '7px 9px' }}><option value="">Move to General Photos</option>{events.filter(eventItem => !eventItem.isArchived).map(eventItem => <option key={eventItem._id} value={eventItem._id}>{eventItem.name}</option>)}</select>
                <button disabled={busy} onClick={handleMoveSelected} className="btn-primary" style={{ padding: '7px 12px', fontSize: '12px' }}>Move Selected</button>
                <button disabled={busy} onClick={handleBulkDelete} style={{ ...smallButton, color: '#c0392b', borderColor: '#efc0c0' }}>Delete Selected</button>
                <button onClick={() => setSelectedPhotoIds([])} style={smallButton}>Deselect</button>
              </div>}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', fontSize: '12px', color: 'var(--subtext)' }}><label style={{ display: 'flex', alignItems: 'center', gap: '7px', cursor: 'pointer' }}><input type="checkbox" checked={allCurrentPageSelected} onChange={e => selectAllCurrentPage(e.target.checked)} /> Select all on this page</label><span style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}> <button type="button" onClick={selectAllInSection} style={smallButton}>Select all in this section</button> Drag across cards on desktop; use checkboxes on mobile.</span></div>

              <div className="admin-photo-grid">
                {photos.map(photo => {
                  const checked = selectedPhotoIds.includes(photo._id)
                  return <div key={photo._id} className={`admin-photo-card ${checked ? 'selected' : ''}`} draggable={!busy && !uploading}
                    onDragStart={event => { if (event.target.closest('input,button')) { event.preventDefault(); return } setDraggedPhotoId(photo._id); event.dataTransfer.effectAllowed = 'move' }}
                    onDragOver={event => event.preventDefault()}
                    onDrop={event => { event.preventDefault(); handleReorderPhotos(photo._id) }}
                    onDragEnd={() => setDraggedPhotoId(null)} title="Drag to change photo order">
                    <div className="admin-photo-image" onClick={() => setPreviewPhoto(photo)} role="button" tabIndex={0}
                      onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') setPreviewPhoto(photo) }}>
                      <img src={photo.thumbnailUrl || photo.imageUrl} alt={photo.refNumber} loading="lazy" />
                      <label className="photo-select" onClick={event => event.stopPropagation()}>
                        <input type="checkbox" checked={checked} onChange={event => handlePhotoSelection(photo._id, event.target.checked, event.nativeEvent.shiftKey)} aria-label={`Select ${photo.refNumber}`} />
                      </label>
                      {!photo.visible && <span className="hidden-photo-label">Hidden</span>}
                      <span className="photo-open-hint">View</span>
                    </div>
                    <div style={{ padding: '7px 8px' }}>
                      <div style={{ fontSize: '10px', color: 'var(--subtext)', marginBottom: '6px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{photo.refNumber}</div>
                      <div style={{ display: 'flex', gap: '5px' }}>
                        <button onClick={() => toggleVisibility(photo)} style={miniButton}>{photo.visible ? 'Hide' : 'Show'}</button>
                        <button onClick={() => handleDeleteOne(photo._id)} style={{ ...miniButton, color: '#c0392b', borderColor: '#efc0c0' }}>Delete</button>
                      </div>
                    </div>
                  </div>
                })}
                {photos.length === 0 && <p style={{ color: 'var(--subtext)', gridColumn: '1/-1', fontSize: '13px', padding: '24px 0' }}>{searchQuery ? 'No photos match this reference.' : 'No photos in this section yet.'}</p>}
              </div>
              {totalPages > 1 && <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '12px', marginTop: '22px' }}><button disabled={page <= 1} onClick={() => fetchPhotos(selected._id, activeScope, page - 1, searchQuery)} style={smallButton}>← Previous</button><span style={{ fontSize: '12px', color: 'var(--subtext)' }}>Page {page} / {totalPages}</span><button disabled={page >= totalPages} onClick={() => fetchPhotos(selected._id, activeScope, page + 1, searchQuery)} style={smallButton}>Next →</button></div>}
            </div>}
          </div>
        ) : <div style={{ background: '#fff', borderRadius: '16px', padding: '48px', border: '1.5px solid var(--border)', textAlign: 'center' }}><div style={{ fontSize: '48px', marginBottom: '16px' }}>🔐</div><h3 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', marginBottom: '8px' }}>Select an Album</h3><p style={{ color: 'var(--subtext)', fontSize: '14px' }}>Choose a client album from the left to manage events and photos.</p></div>}
      </div>

      {previewPhoto && <div role="dialog" aria-modal="true" onClick={() => setPreviewPhoto(null)} style={{ position: 'fixed', inset: 0, zIndex: 10000, background: 'rgba(10,10,14,.94)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
        <button onClick={() => setPreviewPhoto(null)} style={{ position: 'absolute', top: '18px', right: '22px', border: 0, background: 'rgba(255,255,255,.15)', color: '#fff', borderRadius: '50%', width: '42px', height: '42px', fontSize: '24px', cursor: 'pointer' }}>×</button>
        <button onClick={event => { event.stopPropagation(); movePreview(-1) }} style={{ position: 'absolute', left: '14px', top: '50%', border: 0, background: 'rgba(255,255,255,.15)', color: '#fff', borderRadius: '50%', width: '42px', height: '42px', fontSize: '24px', cursor: 'pointer' }}>‹</button>
        <div onClick={event => event.stopPropagation()} style={{ maxWidth: 'min(1100px, 88vw)', maxHeight: '88vh', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
          <img src={previewPhoto.displayUrl || previewPhoto.imageUrl} alt={previewPhoto.refNumber} style={{ maxWidth: '100%', maxHeight: '78vh', objectFit: 'contain', borderRadius: '8px' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <span style={{ color: '#fff', fontSize: '13px' }}>{previewPhoto.refNumber}</span>
            <button onClick={() => { setPreviewPhoto(null); handleDeleteOne(previewPhoto._id) }} style={{ ...smallButton, color: '#c0392b' }}>Delete Photo</button>
            <button onClick={() => toggleVisibility(previewPhoto)} style={smallButton}>{previewPhoto.visible ? 'Hide from Client' : 'Show to Client'}</button>
          </div>
        </div>
        <button onClick={event => { event.stopPropagation(); movePreview(1) }} style={{ position: 'absolute', right: '14px', top: '50%', border: 0, background: 'rgba(255,255,255,.15)', color: '#fff', borderRadius: '50%', width: '42px', height: '42px', fontSize: '24px', cursor: 'pointer' }}>›</button>
      </div>}

      <style>{`
        .admin-ca-grid { display:grid; grid-template-columns:320px minmax(0,1fr); gap:24px; }
        .admin-form-grid { display:grid; grid-template-columns:1fr 1fr; gap:16px; }
        .admin-photo-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(132px,1fr)); gap:10px; user-select:none; }
        .admin-photo-card { min-width:0; border-radius:10px; overflow:hidden; border:1.5px solid var(--border); background:#fff; transition:border-color .15s,box-shadow .15s; }
        .admin-photo-card.selected { border-color:var(--btn-bg); box-shadow:0 0 0 2px rgba(150,110,190,.18); }
        .admin-photo-image { aspect-ratio:1; position:relative; background:#eee; }
        .admin-photo-image img { width:100%; height:100%; object-fit:cover; display:block; pointer-events:none; }
        .photo-select { position:absolute; top:7px; left:7px; display:flex; align-items:center; justify-content:center; background:rgba(255,255,255,.96); border:1px solid rgba(30,30,30,.15); border-radius:4px; padding:2px; width:22px; height:22px; cursor:pointer; box-shadow:0 1px 4px rgba(0,0,0,.18); }
        .photo-select input { appearance:auto; margin:0; padding:0; width:16px; height:16px; cursor:pointer; accent-color:var(--btn-bg); }
        .admin-photo-image { cursor:zoom-in; }
        .photo-open-hint { position:absolute; right:6px; bottom:6px; background:rgba(0,0,0,.55); color:#fff; border-radius:4px; padding:3px 6px; font-size:9px; opacity:0; transition:opacity .15s; }
        .admin-photo-image:hover .photo-open-hint { opacity:1; }
        .hidden-photo-label { position:absolute; right:6px; top:7px; background:rgba(30,30,30,.75); color:#fff; border-radius:4px; padding:3px 5px; font-size:9px; }
        @media (max-width:900px) { .admin-ca-grid { grid-template-columns:1fr; } }
        @media (max-width:768px) { .admin-form-grid { grid-template-columns:1fr; } .admin-photo-grid { grid-template-columns:repeat(3,minmax(0,1fr)); gap:6px; } }
        @media (max-width:430px) { .admin-photo-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
      `}</style>
    </AdminLayout>
  )
}

const smallButton = { border: '1px solid var(--border)', background: '#fff', borderRadius: '7px', padding: '7px 10px', fontSize: '11px', color: 'var(--heading)', cursor: 'pointer', whiteSpace: 'nowrap' }
const miniButton = { flex: 1, padding: '4px', border: '1px solid var(--border)', borderRadius: '4px', background: 'none', cursor: 'pointer', fontSize: '10px', color: 'var(--heading)', fontFamily: 'var(--font-body)' }
