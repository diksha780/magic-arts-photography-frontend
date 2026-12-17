import { useState, useRef, useEffect } from 'react'

export default function LazyImage({ src, alt, style, className, onClick }) {
  const [loaded, setLoaded] = useState(false)
  const [inView, setInView] = useState(false)
  const imgRef = useRef()

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { rootMargin: '200px' }
    )
    if (imgRef.current) observer.observe(imgRef.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={imgRef} style={{ position: 'relative', overflow: 'hidden', ...style }}>
      {!loaded && (
        <div className="skeleton" style={{ position: 'absolute', inset: 0 }} />
      )}
      {inView && (
        <img
          src={src}
          alt={alt}
          className={className}
          onClick={onClick}
          onLoad={() => setLoaded(true)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: loaded ? 1 : 0,
            transition: 'opacity 0.5s ease',
            cursor: onClick ? 'pointer' : 'default',
          }}
        />
      )}
    </div>
  )
}
