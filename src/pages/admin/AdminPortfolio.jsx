import { useCallback, useEffect, useRef, useState } from 'react'
import AdminLayout from './AdminLayout'
import axios from 'axios'
import toast from 'react-hot-toast'

const IS = { display: 'block', fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--subtext)', marginBottom: '8px' }
const INP = { width: '100%', padding: '11px 13px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-body)', fontSize: '14px', color: 'var(--heading)', outline: 'none', background: 'var(--bg)' }
const PAGE_SIZE = 50
const MAX_FILES = 200
const CONCURRENCY = 5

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
    xhr.upload.onprogress = event => { if (event.lengthComputable) onProgress(Math.round(event.loaded / event.total * 100)) }
    xhr.onload = () => {
      let data
      try { data = JSON.parse(xhr.responseText) } catch { return reject(new Error('Cloudinary returned an invalid response.')) }
      if (xhr.status >= 200 && xhr.status < 300) resolve(data)
      else reject(new Error(data.error?.message || 'Cloudinary upload failed.'))
    }
    xhr.onerror = () => reject(new Error('Network error while uploading.'))
    xhr.send(body)
  })
}

async function runPool(items, concurrency, worker) {
  let cursor = 0
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor++
      await worker(items[index], index)
    }
  }))
}

export default function AdminPortfolio() {
  const [categories, setCategories] = useState([])
  const [selected, setSelected] = useState(null)
  const [subcategories, setSubcategories] = useState([])
  const [photos, setPhotos] = useState([])
  const [tab, setTab] = useState('subcategories')
  const [catForm, setCatForm] = useState({ name: '', slug: '', description: '', coverImage: null })
  const [subcatForm, setSubcatForm] = useState({ name: '', description: '' })
  const [selectedSubcat, setSelectedSubcat] = useState('all')
  const [uploadTargetSubcat, setUploadTargetSubcat] = useState('')
  const [queue, setQueue] = useState([])
  const [uploading, setUploading] = useState(false)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalPhotos, setTotalPhotos] = useState(0)
  const [search, setSearch] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedIds, setSelectedIds] = useState([])
  const [moveTarget, setMoveTarget] = useState('')
  const [busy, setBusy] = useState(false)
  const [preview, setPreview] = useState(null)
  const [draggedId, setDraggedId] = useState(null)
  // Cache only the current admin session's paginated JSON results. No image
  // files are cached here; thumbnails continue to load from Cloudinary.
  const photoCache = useRef(new Map())
  const invalidatePhotoCache = categoryId => {
    if (!categoryId) { photoCache.current.clear(); return }
    for (const key of photoCache.current.keys()) {
      if (key.startsWith(`${categoryId}|`)) photoCache.current.delete(key)
    }
  }

  const fetchCategories = useCallback(async () => {
    try { const r = await axios.get('/api/admin/portfolio/categories'); setCategories(r.data || []) }
    catch { toast.error('Could not load portfolio categories.') }
  }, [])

  const fetchSubcategories = useCallback(async category => {
    const r = await axios.get(`/api/portfolio/categories/${category.slug}`)
    setSubcategories(r.data.subcategories || [])
  }, [])

  const fetchPhotos = useCallback(async (categoryId, subcat = selectedSubcat, nextPage = 1, query = searchQuery, force = false) => {
    if (!categoryId) return
    const cacheKey = `${categoryId}|${subcat}|${nextPage}|${query || ''}`
    const cached = !force ? photoCache.current.get(cacheKey) : null
    if (cached) {
      setPhotos(cached.photos)
      setPage(cached.page)
      setTotalPages(cached.totalPages)
      setTotalPhotos(cached.total)
      return
    }
    const params = { page: nextPage, limit: PAGE_SIZE }
    if (subcat === 'general') params.subcategoryId = 'general'
    else if (subcat !== 'all') params.subcategoryId = subcat
    if (query) params.q = query
    const r = await axios.get(`/api/admin/portfolio/categories/${categoryId}/photos`, { params })
    const result = {
      photos: r.data.photos || [],
      page: r.data.page || nextPage,
      totalPages: r.data.totalPages || 1,
      total: r.data.total || 0,
    }
    photoCache.current.set(cacheKey, result)
    // Keep the cache bounded during long admin sessions.
    if (photoCache.current.size > 30) {
      const oldestKey = photoCache.current.keys().next().value
      if (oldestKey) photoCache.current.delete(oldestKey)
    }
    setPhotos(result.photos)
    setPage(result.page)
    setTotalPages(result.totalPages)
    setTotalPhotos(result.total)
  }, [selectedSubcat, searchQuery])

  useEffect(() => { fetchCategories() }, [fetchCategories])
  useEffect(() => {
    if (!selected) return
    fetchSubcategories(selected).catch(() => toast.error('Could not load subcategories.'))
    fetchPhotos(selected._id, selectedSubcat, 1, '').catch(() => toast.error('Could not load category photos.'))
    setSelectedIds([]); setPage(1); setSearch(''); setSearchQuery('')
  }, [selected?._id])

  useEffect(() => {
    if (!preview) return
    const key = e => { if (e.key === 'Escape') setPreview(null); if (e.key === 'ArrowLeft') movePreview(-1); if (e.key === 'ArrowRight') movePreview(1) }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [preview, photos])

  const movePreview = direction => {
    if (!preview) return
    const index = photos.findIndex(p => p._id === preview._id)
    if (photos[index + direction]) setPreview(photos[index + direction])
  }

  const refresh = async (nextPage = page, query = searchQuery) => {
    if (!selected) return
    invalidatePhotoCache(selected._id)
    await Promise.all([fetchPhotos(selected._id, selectedSubcat, nextPage, query, true), fetchCategories()])
  }

  const handleSelectCategory = category => {
    const unfinished = queue.some(item => ['queued', 'failed', 'uploaded'].includes(item.status))
    if (uploading || unfinished) { toast.error('Finish or clear the current upload queue before switching categories.'); return }
    setQueue([])
    setSelected(category)
    setSelectedSubcat('all')
    setUploadTargetSubcat('')
    setTab('subcategories')
  }

  const createCategory = async e => {
    e.preventDefault()
    try {
      if (!catForm.coverImage) { toast.error('Please select a category cover image.'); return }
      const signed = await axios.post('/api/admin/media/signature', { kind: 'portfolioCategory', files: [{ size: catForm.coverImage.size, type: catForm.coverImage.type }] })
      const uploaded = await uploadToCloudinary(catForm.coverImage, signed.data)
      const r = await axios.post('/api/admin/media/commit', { kind: 'portfolioCategory', name: catForm.name, slug: catForm.slug, description: catForm.description, photos: [{ public_id: uploaded.public_id, secure_url: uploaded.secure_url }] })
      toast.success('Category created.')
      setCatForm({ name: '', slug: '', description: '', coverImage: null })
      await fetchCategories()
      setSelected(r.data); setSelectedSubcat('all'); setTab('subcategories')
    } catch (error) { toast.error(error.response?.data?.message || 'Could not create category.') }
  }

  const deleteCategory = async id => {
    if (!window.confirm('Permanently delete this category, its subcategories and all its photos from Cloudinary?')) return
    try {
      await axios.delete(`/api/portfolio/categories/${id}`)
      invalidatePhotoCache(id)
      toast.success('Category deleted.')
      if (selected?._id === id) setSelected(null)
      fetchCategories()
    } catch (error) { toast.error(error.response?.data?.message || 'Category deletion failed.') }
  }

  const createSubcategory = async e => {
    e.preventDefault()
    if (!selected) return
    try {
      await axios.post(`/api/portfolio/categories/${selected._id}/subcategories`, subcatForm)
      setSubcatForm({ name: '', description: '' })
      await fetchSubcategories(selected)
      toast.success('Subcategory created.')
    } catch (error) { toast.error(error.response?.data?.message || 'Could not create subcategory.') }
  }

  const deleteSubcategory = async sub => {
    const mode = window.confirm(`Delete “${sub.name}” and move its ${sub.photoCount || 0} photos to No Subcategory? Press Cancel to permanently delete the photos instead.`) ? 'move' : 'delete'
    if (mode === 'delete' && !window.confirm('Permanently delete all photos in this subcategory from Cloudinary?')) return
    try {
      await axios.delete(`/api/portfolio/categories/${selected._id}/subcategories/${sub._id}`, { params: { mode } })
      invalidatePhotoCache(selected._id)
      setSelectedSubcat('all'); setUploadTargetSubcat('')
      await fetchSubcategories(selected); await fetchPhotos(selected._id, 'all', 1, '')
      toast.success(mode === 'move' ? 'Subcategory deleted; photos moved to No Subcategory.' : 'Subcategory and photos deleted.')
    } catch (error) { toast.error(error.response?.data?.message || 'Could not delete subcategory.') }
  }

  const addFiles = fileList => {
    const incoming = Array.from(fileList || [])
    const valid = incoming.filter(file => file.type.startsWith('image/') && file.size > 0 && file.size <= 30 * 1024 * 1024)
    if (valid.length !== incoming.length) toast.error('Only image files up to 30 MB are accepted.')
    setQueue(current => {
      const keys = new Set(current.map(item => `${item.file.name}-${item.file.size}-${item.file.lastModified}`))
      const unique = valid.filter(file => { const key = `${file.name}-${file.size}-${file.lastModified}`; if (keys.has(key)) return false; keys.add(key); return true })
      if (current.length + unique.length > MAX_FILES) { toast.error(`Maximum ${MAX_FILES} photos per batch.`); return current }
      return [...current, ...unique.map((file, i) => ({ id: `${file.name}-${file.size}-${file.lastModified}-${Date.now()}-${i}`, file, status: 'queued', progress: 0, result: null, targetSubcategoryId: null, error: '' }))]
    })
  }
  const updateQueue = (id, patch) => setQueue(current => current.map(item => item.id === id ? { ...item, ...patch } : item))

  const uploadPhotos = async e => {
    e.preventDefault()
    if (!selected) return
    const pending = queue.filter(item => ['queued', 'failed'].includes(item.status))
    const uploadedBefore = queue.filter(item => item.status === 'uploaded' && item.result)
    if (!pending.length && !uploadedBefore.length) return
    setUploading(true)
    try {
      let signature = null
      const successful = []
      if (pending.length) {
        const r = await axios.post(`/api/admin/portfolio/categories/${selected._id}/photos/signature`, { subcategoryId: uploadTargetSubcat || null, files: pending.map(item => ({ size: item.file.size, type: item.file.type })) })
        signature = r.data
      }
      await runPool(pending, CONCURRENCY, async item => {
        updateQueue(item.id, { status: 'uploading', progress: 0, error: '' })
        try {
          const result = await uploadToCloudinary(item.file, signature, progress => updateQueue(item.id, { progress }))
          successful.push({ id: item.id, result, targetSubcategoryId: uploadTargetSubcat || null })
          updateQueue(item.id, { status: 'uploaded', progress: 100, result, targetSubcategoryId: uploadTargetSubcat || null })
        } catch (error) { updateQueue(item.id, { status: 'failed', error: error.message || 'Upload failed.' }) }
      })
      const toSave = [
        ...uploadedBefore.map(item => ({ id: item.id, result: item.result, targetSubcategoryId: item.targetSubcategoryId || null })),
        ...successful,
      ]
      if (toSave.length) {
        const groups = new Map()
        toSave.forEach(item => {
          const key = item.targetSubcategoryId || ''
          if (!groups.has(key)) groups.set(key, [])
          groups.get(key).push(item)
        })
        let saved = 0
        for (const [subcategoryId, group] of groups) {
          await axios.post(`/api/admin/portfolio/categories/${selected._id}/photos/commit`, {
            subcategoryId: subcategoryId || null,
            photos: group.map(item => ({ public_id: item.result.public_id, secure_url: item.result.secure_url })),
          })
          const ids = new Set(group.map(item => item.id))
          setQueue(current => current.map(item => ids.has(item.id) ? { ...item, status: 'saved' } : item))
          saved += group.length
        }
        toast.success(`${saved} photo(s) uploaded and saved.`)
        await refresh(1, searchQuery)
      }
      const failed = pending.length - successful.length
      if (failed) toast.error(`${failed} photo(s) failed. Retry will upload only failed files.`)
    } catch (error) { toast.error(error.response?.data?.message || 'Upload could not be completed.') }
    finally { setUploading(false) }
  }

  const selectOne = (id, checked, shiftKey = false) => {
    setSelectedIds(current => checked ? [...new Set([...current, id])] : current.filter(x => x !== id))
  }
  const selectPage = checked => {
    const ids = photos.map(photo => photo._id)
    setSelectedIds(current => checked ? [...new Set([...current, ...ids])] : current.filter(id => !ids.includes(id)))
  }
  const selectSection = async () => {
    const params = {}
    if (selectedSubcat === 'general') params.subcategoryId = 'general'
    else if (selectedSubcat !== 'all') params.subcategoryId = selectedSubcat
    try {
      const r = await axios.get(`/api/admin/portfolio/categories/${selected._id}/photos/ids`, { params })
      setSelectedIds(current => [...new Set([...current, ...(r.data.photoIds || [])])])
      toast.success(`${r.data.total} photos selected.`)
    } catch { toast.error('Could not select all photos.') }
  }
  const bulkDelete = async () => {
    if (!selectedIds.length || !window.confirm(`Permanently delete ${selectedIds.length} selected portfolio photos?`)) return
    setBusy(true)
    let deleted = 0
    try {
      for (let i = 0; i < selectedIds.length; i += 100) {
        const chunk = selectedIds.slice(i, i + 100)
        await axios.delete(`/api/admin/portfolio/categories/${selected._id}/photos/bulk`, { data: { photoIds: chunk } })
        deleted += chunk.length
        setSelectedIds(current => current.filter(id => !chunk.includes(id)))
      }
      setSelectedIds([]); toast.success(`${deleted} photos deleted.`)
    } catch (error) { toast.error(`${deleted} deleted. Remaining photos kept selected. ${error.response?.data?.message || ''}`) }
    finally { await refresh(Math.min(page, totalPages)).catch(() => {}); setBusy(false) }
  }
  const moveSelected = async () => {
    if (!selectedIds.length) return
    const target = moveTarget || null
    const label = target ? subcategories.find(s => s._id === target)?.name : 'No Subcategory'
    if (!window.confirm(`Move ${selectedIds.length} photos to ${label}? They will not be re-uploaded.`)) return
    setBusy(true)
    try {
      for (let i = 0; i < selectedIds.length; i += 200) {
        const chunk = selectedIds.slice(i, i + 200)
        await axios.patch(`/api/admin/portfolio/categories/${selected._id}/photos/move`, { photoIds: chunk, subcategoryId: target })
        setSelectedIds(current => current.filter(id => !chunk.includes(id)))
      }
      setSelectedIds([]); toast.success(`Photos moved to ${label}.`); await refresh(1)
    } catch (error) { toast.error(error.response?.data?.message || 'Could not move photos.') }
    finally { setBusy(false) }
  }
  const toggleVisibility = async photo => {
    try {
      await axios.put(`/api/portfolio/photos/${photo._id}`, { visible: !photo.visible })
      invalidatePhotoCache(selected?._id)
      setPhotos(current => current.map(p => p._id === photo._id ? { ...p, visible: !photo.visible } : p))
      toast.success(photo.visible ? 'Photo hidden from portfolio.' : 'Photo visible in portfolio.')
    } catch (error) { toast.error(error.response?.data?.message || 'Could not update visibility.') }
  }
  const deleteOne = async id => {
    if (!window.confirm('Permanently delete this photo from Cloudinary and the portfolio?')) return
    try {
      await axios.delete(`/api/admin/portfolio/categories/${selected._id}/photos/bulk`, { data: { photoIds: [id] } })
      setSelectedIds(current => current.filter(x => x !== id)); await refresh(page); toast.success('Photo deleted.')
    } catch (error) { toast.error(error.response?.data?.message || 'Could not delete photo.') }
  }
  const reorderPhotos = async targetId => {
    if (!draggedId || draggedId === targetId) return
    const from = photos.findIndex(p => p._id === draggedId), to = photos.findIndex(p => p._id === targetId)
    if (from < 0 || to < 0) return
    const reordered = [...photos], [moved] = reordered.splice(from, 1); reordered.splice(to, 0, moved)
    setPhotos(reordered); setDraggedId(null)
    try {
      await axios.patch(`/api/admin/portfolio/categories/${selected._id}/photos/reorder`, { photoIds: reordered.map(p => p._id) })
      invalidatePhotoCache(selected._id)
      toast.success('Photo order saved.')
    } catch (error) { toast.error(error.response?.data?.message || 'Could not save photo order.'); refresh(page) }
  }

  const allPageSelected = photos.length > 0 && photos.every(photo => selectedIds.includes(photo._id))
  const pendingCount = queue.filter(item => ['queued', 'failed', 'uploaded'].includes(item.status)).length
  const savedCount = queue.filter(item => item.status === 'saved').length
  const failedCount = queue.filter(item => item.status === 'failed').length
  const filterName = selectedSubcat === 'all' ? 'All Category Photos' : selectedSubcat === 'general' ? 'No Subcategory' : subcategories.find(s => s._id === selectedSubcat)?.name || 'Subcategory Photos'

  return (
    <AdminLayout title="Portfolio Manager">
      <div className="admin-pf-grid" style={{ alignItems: 'start' }}>
        <div>
          <div style={{ background: '#fff', borderRadius: '16px', padding: '24px', border: '1.5px solid var(--border)', marginBottom: '20px' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', marginBottom: '20px' }}>New Category</h3>
            <form onSubmit={createCategory}>
              <div style={{ marginBottom: '12px' }}><label style={IS}>Category Name *</label><input value={catForm.name} onChange={e => setCatForm({ ...catForm, name: e.target.value, slug: e.target.value.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') })} placeholder="Wedding" style={INP} required /></div>
              <div style={{ marginBottom: '12px' }}><label style={IS}>URL Slug *</label><input value={catForm.slug} onChange={e => setCatForm({ ...catForm, slug: e.target.value })} style={INP} required /></div>
              <div style={{ marginBottom: '12px' }}><label style={IS}>Description</label><textarea value={catForm.description} onChange={e => setCatForm({ ...catForm, description: e.target.value })} style={{ ...INP, minHeight: '70px', resize: 'vertical' }} /></div>
              <div style={{ marginBottom: '16px' }}><label style={IS}>Cover Image *</label><input type="file" accept="image/*" onChange={e => setCatForm({ ...catForm, coverImage: e.target.files?.[0] || null })} style={{ ...INP, border: '1.5px dashed var(--border)' }} required /></div>
              <button className="btn-primary" type="submit" style={{ width: '100%', justifyContent: 'center' }}>+ Create Category</button>
            </form>
          </div>
          <div style={{ background: '#fff', borderRadius: '16px', padding: '20px', border: '1.5px solid var(--border)' }}>
            <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', marginBottom: '16px' }}>Categories ({categories.length})</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {categories.map(cat => <div key={cat._id} onClick={() => handleSelectCategory(cat)} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', borderRadius: '10px', cursor: 'pointer', background: selected?._id === cat._id ? 'rgba(198,158,240,0.15)' : 'var(--bg)', border: `1.5px solid ${selected?._id === cat._id ? 'var(--btn-bg)' : 'transparent'}` }}>
                <img src={cat.coverImage} alt={cat.name} style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover' }} />
                <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--heading)' }}>{cat.name}</div><div style={{ fontSize: '11px', color: 'var(--subtext)' }}>{cat.photoCount || 0} photos</div></div>
                <button onClick={e => { e.stopPropagation(); deleteCategory(cat._id) }} style={{ border: 0, background: 'none', color: '#c0392b', cursor: 'pointer' }}>🗑</button>
              </div>)}
              {!categories.length && <p style={{ fontSize: '13px', color: 'var(--subtext)' }}>No categories yet.</p>}
            </div>
          </div>
        </div>

        {selected ? <div style={{ background: '#fff', borderRadius: '16px', padding: '24px', border: '1.5px solid var(--border)', minWidth: 0 }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '26px', marginBottom: '4px' }}>{selected.name}</h2>
          <p style={{ color: 'var(--subtext)', fontSize: '13px', marginBottom: '24px' }}>{selected.description}</p>
          <div style={{ display: 'flex', borderBottom: '1.5px solid var(--border)', marginBottom: '24px' }}>
            {['subcategories', 'photos'].map(t => <button key={t} onClick={() => setTab(t)} style={{ padding: '10px 20px', border: 0, background: 'none', cursor: 'pointer', fontFamily: 'var(--font-body)', fontSize: '14px', fontWeight: tab === t ? 600 : 400, color: tab === t ? 'var(--heading)' : 'var(--subtext)', borderBottom: tab === t ? '2px solid var(--btn-bg)' : '2px solid transparent', textTransform: 'capitalize' }}>{t === 'subcategories' ? `Subcategories (${subcategories.length})` : `Photo Manager (${totalPhotos})`}</button>)}
          </div>

          {tab === 'subcategories' && <div>
            <form onSubmit={createSubcategory} style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}><input value={subcatForm.name} onChange={e => setSubcatForm({ ...subcatForm, name: e.target.value })} placeholder="Subcategory name" style={{ ...INP, flex: 2, minWidth: '180px' }} required /><input value={subcatForm.description} onChange={e => setSubcatForm({ ...subcatForm, description: e.target.value })} placeholder="Brief description" style={{ ...INP, flex: 2, minWidth: '150px' }} /><button type="submit" className="btn-primary">+ Add</button></form>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div onClick={() => { setSelectedSubcat('all'); setUploadTargetSubcat(''); setTab('photos'); fetchPhotos(selected._id, 'all', 1, '') }} style={{ padding: '13px 16px', background: 'var(--bg)', borderRadius: '10px', border: '1px solid var(--border)', cursor: 'pointer' }}><strong>All Category Photos</strong><span style={{ float: 'right', color: 'var(--subtext)', fontSize: '12px' }}>{selected.photoCount || 0} photos →</span></div>
              <div onClick={() => { setSelectedSubcat('general'); setUploadTargetSubcat(''); setTab('photos'); fetchPhotos(selected._id, 'general', 1, '') }} style={{ padding: '13px 16px', background: 'var(--bg)', borderRadius: '10px', border: '1px dashed var(--border)', cursor: 'pointer' }}><strong>No Subcategory</strong><span style={{ float: 'right', color: 'var(--subtext)', fontSize: '12px' }}>Unassigned photos →</span></div>
              {subcategories.map(sub => <div key={sub._id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', background: 'var(--bg)', borderRadius: '10px', border: '1px solid var(--border)', cursor: 'pointer' }} onClick={() => { setSelectedSubcat(sub._id); setUploadTargetSubcat(sub._id); setTab('photos'); fetchPhotos(selected._id, sub._id, 1, '') }}><div style={{ flex: 1 }}><strong style={{ fontSize: '14px' }}>{sub.name}</strong>{sub.description && <div style={{ fontSize: '12px', color: 'var(--subtext)' }}>{sub.description}</div>}</div><span style={{ fontSize: '12px', color: 'var(--subtext)' }}>{sub.photoCount || 0} photos</span><button onClick={e => { e.stopPropagation(); deleteSubcategory(sub) }} style={{ ...smallButton, color: '#c0392b' }}>Delete</button></div>)}
            </div>
          </div>}

          {tab === 'photos' && <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}><div><h3 style={{ fontFamily: 'var(--font-display)', fontSize: '21px' }}>{filterName}</h3><p style={{ color: 'var(--subtext)', fontSize: '12px' }}>{totalPhotos} photos · Page {page}/{totalPages}</p></div><button onClick={() => setTab('subcategories')} style={smallButton}>← Back to Subcategories</button></div>
            <div style={{ background: 'var(--bg)', borderRadius: '12px', padding: '18px', border: '1px solid var(--border)', marginBottom: '18px' }}>
              <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', marginBottom: '8px' }}>Upload Photos</h4>
              <p style={{ fontSize: '11px', color: 'var(--subtext)', marginBottom: '12px' }}>Select up to 200 images. Uploads go directly from your browser to Cloudinary (5 simultaneous uploads); Render stores only photo records.</p>
              <form onSubmit={uploadPhotos} style={{ display: 'flex', gap: '12px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                <div style={{ flex: 2, minWidth: '180px' }}><label style={IS}>Choose Photos *</label><input type="file" accept="image/*" multiple disabled={uploading} onChange={e => { addFiles(e.target.files); e.target.value = '' }} style={{ ...INP, border: '1.5px dashed var(--border)' }} /></div>
                <div style={{ flex: 1, minWidth: '160px' }}><label style={IS}>Upload Into</label><select value={uploadTargetSubcat} onChange={e => setUploadTargetSubcat(e.target.value)} disabled={uploading} style={INP}><option value="">No Subcategory</option>{subcategories.map(sub => <option key={sub._id} value={sub._id}>{sub.name}</option>)}</select></div>
                <button type="submit" className="btn-primary" disabled={uploading || !pendingCount}>{uploading ? 'Uploading…' : pendingCount ? `Upload / Retry (${pendingCount})` : 'Upload More Photos'}</button>
              </form>
              {!!queue.length && <div style={{ marginTop: '14px' }}><div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--subtext)', marginBottom: '7px' }}><span>{queue.length} queued · {savedCount} saved · {failedCount} failed</span><button type="button" disabled={uploading} onClick={() => { if (queue.some(item => item.status === 'uploaded') && !window.confirm('Some uploaded images are not saved to the database yet. Clear their retry information?')) return; setQueue([]) }} style={smallButton}>Clear queue</button></div><div style={{ maxHeight: '160px', overflowY: 'auto', display: 'grid', gap: '6px' }}>{queue.map(item => <div key={item.id} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 90px 20px', gap: '8px', fontSize: '11px', alignItems: 'center' }}><span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.file.name}</span><span style={{ color: item.status === 'failed' ? '#c0392b' : item.status === 'saved' ? '#23834b' : 'var(--subtext)' }}>{item.status === 'uploading' ? `${item.progress}%` : item.status}</span><button type="button" disabled={uploading || item.status === 'saved'} onClick={() => setQueue(current => current.filter(q => q.id !== item.id))} style={{ border: 0, background: 'none', color: '#c0392b', cursor: 'pointer' }}>×</button>{item.status === 'failed' && <small style={{ gridColumn: '1/-1', color: '#c0392b' }}>{item.error}</small>}<div style={{ gridColumn: '1/-1', height: '3px', background: '#eee', borderRadius: '4px' }}><div style={{ width: `${item.progress}%`, height: '3px', background: 'var(--btn-bg)' }} /></div></div>)}</div></div>}
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}><input value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && (setSearchQuery(search.trim()), fetchPhotos(selected._id, selectedSubcat, 1, search.trim()))} placeholder="Search by MART-P reference" style={{ ...INP, flex: '1 1 220px' }} /><button className="btn-primary" onClick={() => { setSearchQuery(search.trim()); fetchPhotos(selected._id, selectedSubcat, 1, search.trim()) }}>Search</button><button onClick={() => { setSearch(''); setSearchQuery(''); fetchPhotos(selected._id, selectedSubcat, 1, '') }} style={smallButton}>Reset</button></div>
            {!!selectedIds.length && <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap', padding: '12px', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '10px', marginBottom: '12px' }}><strong style={{ fontSize: '13px' }}>{selectedIds.length} selected</strong><select value={moveTarget} onChange={e => setMoveTarget(e.target.value)} style={{ ...INP, width: 'auto', minWidth: '160px', padding: '7px' }}><option value="">No Subcategory</option>{subcategories.map(sub => <option key={sub._id} value={sub._id}>{sub.name}</option>)}</select><button disabled={busy} onClick={moveSelected} className="btn-primary" style={{ padding: '7px 12px', fontSize: '12px' }}>Move Selected</button><button disabled={busy} onClick={bulkDelete} style={{ ...smallButton, color: '#c0392b' }}>Delete Selected</button><button onClick={() => setSelectedIds([])} style={smallButton}>Deselect</button></div>}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', fontSize: '12px', color: 'var(--subtext)', marginBottom: '10px' }}><label style={{ display: 'flex', gap: '7px', alignItems: 'center' }}><input type="checkbox" checked={allPageSelected} onChange={e => selectPage(e.target.checked)} /> Select all on this page</label><button onClick={selectSection} style={smallButton}>Select all in this section</button><span>Click a photo to preview · Drag to reorder</span></div>
            <div className="portfolio-admin-photo-grid">{photos.map(photo => <div key={photo._id} className={`portfolio-admin-photo ${selectedIds.includes(photo._id) ? 'selected' : ''}`} draggable={!busy && !uploading} onDragStart={e => { if (e.target.closest('input,button')) { e.preventDefault(); return } setDraggedId(photo._id); e.dataTransfer.effectAllowed = 'move' }} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); reorderPhotos(photo._id) }} onDragEnd={() => setDraggedId(null)}>
              <div className="portfolio-admin-photo-image" onClick={() => setPreview(photo)}><img src={photo.thumbnailUrl || photo.imageUrl} alt={photo.refNumber} loading="lazy" /><label onClick={e => e.stopPropagation()}><input type="checkbox" checked={selectedIds.includes(photo._id)} onChange={e => selectOne(photo._id, e.target.checked)} /></label>{!photo.visible && <span className="portfolio-hidden">Hidden</span>}</div>
              <div style={{ padding: '7px' }}><div style={{ fontSize: '10px', color: 'var(--subtext)', marginBottom: '6px' }}>{photo.refNumber}</div><div style={{ display: 'flex', gap: '4px' }}><button onClick={() => toggleVisibility(photo)} style={miniButton}>{photo.visible ? 'Hide' : 'Show'}</button><button onClick={() => deleteOne(photo._id)} style={{ ...miniButton, color: '#c0392b' }}>Delete</button></div></div>
            </div>)}{!photos.length && <p style={{ gridColumn: '1/-1', color: 'var(--subtext)', fontSize: '13px', padding: '24px 0' }}>{searchQuery ? 'No matching photos.' : 'No photos in this section yet.'}</p>}</div>
            {totalPages > 1 && <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '12px', marginTop: '20px' }}><button disabled={page <= 1} onClick={() => fetchPhotos(selected._id, selectedSubcat, page - 1)} style={smallButton}>← Previous</button><span style={{ fontSize: '12px', color: 'var(--subtext)' }}>Page {page} / {totalPages}</span><button disabled={page >= totalPages} onClick={() => fetchPhotos(selected._id, selectedSubcat, page + 1)} style={smallButton}>Next →</button></div>}
          </div>}
        </div> : <div style={{ background: '#fff', borderRadius: '16px', padding: '48px', border: '1.5px solid var(--border)', textAlign: 'center' }}><div style={{ fontSize: '48px', marginBottom: '16px' }}>📁</div><h3 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', marginBottom: '8px' }}>Select a Category</h3><p style={{ color: 'var(--subtext)', fontSize: '14px' }}>Choose a category from the left to manage subcategories and photos.</p></div>}
      </div>

      {preview && <div onClick={() => setPreview(null)} style={{ position: 'fixed', inset: 0, zIndex: 10000, background: 'rgba(10,10,14,.94)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}><button onClick={() => setPreview(null)} style={closeButton}>×</button><button onClick={e => { e.stopPropagation(); movePreview(-1) }} style={{ ...navButton, left: 14 }}>‹</button><div onClick={e => e.stopPropagation()} style={{ maxWidth: '88vw', maxHeight: '88vh', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}><img src={preview.displayUrl || preview.imageUrl} alt={preview.refNumber} style={{ maxWidth: '100%', maxHeight: '78vh', objectFit: 'contain', borderRadius: '8px' }} /><div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}><span style={{ color: '#fff', fontSize: '13px' }}>{preview.refNumber}</span><button onClick={() => { setPreview(null); deleteOne(preview._id) }} style={smallButton}>Delete</button><button onClick={() => toggleVisibility(preview)} style={smallButton}>{preview.visible ? 'Hide' : 'Show'}</button></div></div><button onClick={e => { e.stopPropagation(); movePreview(1) }} style={{ ...navButton, right: 14 }}>›</button></div>}

      <style>{`
        .admin-pf-grid { display:grid; grid-template-columns:300px minmax(0,1fr); gap:24px; }
        .portfolio-admin-photo-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(132px,1fr)); gap:10px; }
        .portfolio-admin-photo { min-width:0; border-radius:10px; overflow:hidden; border:1.5px solid var(--border); background:#fff; }
        .portfolio-admin-photo.selected { border-color:var(--btn-bg); box-shadow:0 0 0 2px rgba(150,110,190,.18); }
        .portfolio-admin-photo-image { aspect-ratio:1; position:relative; cursor:zoom-in; background:#eee; }
        .portfolio-admin-photo-image img { width:100%; height:100%; object-fit:cover; display:block; }
        .portfolio-admin-photo-image label { position:absolute; top:7px; left:7px; display:flex; align-items:center; justify-content:center; width:22px; height:22px; border:1px solid rgba(0,0,0,.12); border-radius:4px; background:rgba(255,255,255,.96); padding:2px; cursor:pointer; }
        .portfolio-admin-photo-image input { margin:0; width:16px; height:16px; accent-color:var(--btn-bg); }
        .portfolio-hidden { position:absolute; right:6px; top:7px; color:#fff; background:rgba(0,0,0,.65); padding:3px 6px; border-radius:4px; font-size:9px; }
        @media(max-width:768px) { .admin-pf-grid { grid-template-columns:1fr; } .portfolio-admin-photo-grid { grid-template-columns:repeat(3,minmax(0,1fr)); gap:6px; } }
        @media(max-width:430px) { .portfolio-admin-photo-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
      `}</style>
    </AdminLayout>
  )
}

const smallButton = { border: '1px solid var(--border)', background: '#fff', borderRadius: '7px', padding: '7px 10px', fontSize: '11px', color: 'var(--heading)', cursor: 'pointer', whiteSpace: 'nowrap' }
const miniButton = { flex: 1, padding: '4px', border: '1px solid var(--border)', borderRadius: '4px', background: 'none', cursor: 'pointer', fontSize: '10px', color: 'var(--heading)', fontFamily: 'var(--font-body)' }
const closeButton = { position: 'absolute', top: '18px', right: '22px', border: 0, background: 'rgba(255,255,255,.15)', color: '#fff', borderRadius: '50%', width: '42px', height: '42px', fontSize: '24px', cursor: 'pointer' }
const navButton = { position: 'absolute', top: '50%', border: 0, background: 'rgba(255,255,255,.15)', color: '#fff', borderRadius: '50%', width: '42px', height: '42px', fontSize: '24px', cursor: 'pointer' }
