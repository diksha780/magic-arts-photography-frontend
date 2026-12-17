export default function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null

  const pages = []
  for (let i = 1; i <= totalPages; i++) pages.push(i)

  return (
    <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '48px', flexWrap: 'wrap' }}>
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        style={{
          width: '40px', height: '40px', borderRadius: '50%', border: '1.5px solid var(--border)',
          background: 'transparent', cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
          opacity: currentPage === 1 ? 0.4 : 1, fontSize: '16px', transition: 'all 0.3s',
        }}
      >
        ‹
      </button>

      {pages.map(p => (
        <button
          key={p}
          onClick={() => onPageChange(p)}
          style={{
            width: '40px', height: '40px', borderRadius: '50%', border: '1.5px solid',
            borderColor: p === currentPage ? 'var(--btn-bg)' : 'var(--border)',
            background: p === currentPage ? 'var(--btn-bg)' : 'transparent',
            color: 'var(--heading)', cursor: 'pointer', fontSize: '14px',
            fontFamily: 'var(--font-body)', fontWeight: p === currentPage ? 600 : 400,
            transition: 'all 0.3s',
          }}
        >
          {p}
        </button>
      ))}

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        style={{
          width: '40px', height: '40px', borderRadius: '50%', border: '1.5px solid var(--border)',
          background: 'transparent', cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
          opacity: currentPage === totalPages ? 0.4 : 1, fontSize: '16px', transition: 'all 0.3s',
        }}
      >
        ›
      </button>
    </div>
  )
}
