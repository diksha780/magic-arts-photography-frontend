// Direct browser-to-Cloudinary upload helper. Never uses the shared Axios client,
// so the admin Bearer token is never sent to Cloudinary.
export function uploadToCloudinary(file, signature, onProgress = () => {}) {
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
    xhr.onerror = () => reject(new Error('Network error while uploading to Cloudinary.'))
    xhr.onabort = () => reject(new Error('Upload cancelled.'))
    xhr.send(body)
  })
}

export async function uploadFilesToCloudinary(files, signature, concurrency = 3) {
  const results = new Array(files.length)
  let cursor = 0
  await Promise.all(Array.from({ length: Math.min(concurrency, files.length) }, async () => {
    while (cursor < files.length) {
      const index = cursor++
      results[index] = await uploadToCloudinary(files[index], signature)
    }
  }))
  return results
}
