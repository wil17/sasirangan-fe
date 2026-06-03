// ── Format Rupiah ─────────────────────────────────────────────────────────
export const formatRupiah = (number) => {
  if (!number && number !== 0) return 'Rp 0'
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(number)
}

// ── Format tanggal ────────────────────────────────────────────────────────
export const formatDate = (dateStr, opts = {}) => {
  if (!dateStr) return '-'
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric', month: 'long', year: 'numeric', ...opts,
    }).format(new Date(dateStr))
  } catch {
    return '-'
  }
}

// ── Status Order ──────────────────────────────────────────────────────────
export const ORDER_STATUS = {
  pending:         { label: 'Menunggu',      color: 'badge-amber' },
  waiting_payment: { label: 'Belum Bayar',   color: 'badge-amber' },
  paid:            { label: 'Dibayar',       color: 'badge-brown' },
  processing:      { label: 'Diproses',      color: 'badge-brown' },
  shipped:         { label: 'Dikirim',       color: 'badge-brown' },
  delivered:       { label: 'Terkirim',      color: 'badge-green' },
  completed:       { label: 'Selesai',       color: 'badge-green' },
  cancelled:       { label: 'Dibatalkan',    color: 'badge-red'   },
  refunded:        { label: 'Dikembalikan',  color: 'badge-red'   },
}

export const getStatusBadge = (status) =>
  ORDER_STATUS[status] || { label: status || '-', color: 'badge-brown' }

// ── Motif Labels ──────────────────────────────────────────────────────────
export const MOTIF_LABELS = {
  kembang:        'Kembang',
  geometris:      'Geometris',
  banjar_classic: 'Banjar Classic',
  naga_balimbur:  'Naga Balimbur',
  hiris_pudak:    'Hiris Pudak',
  tampuk_manggis: 'Tampuk Manggis',
  daun_jeruju:    'Daun Jeruju',
  awan_berarak:   'Awan Berarak',
  iris_pudak:     'Iris Pudak',
  custom:         'Custom',
}

// ── Product Type Labels ───────────────────────────────────────────────────
export const PRODUCT_TYPE_LABELS = {
  kain_mentah:  'Kain Mentah',
  baju:         'Baju',
  baju_couple:  'Baju Couple',
  sarung:       'Sarung',
  mukena:       'Mukena',
  tas:          'Tas',
  selendang:    'Selendang',
  kerudung:     'Kerudung',
  aksesoris:    'Aksesoris',
  lainnya:      'Lainnya',
}

// ── Truncate text ─────────────────────────────────────────────────────────
export const truncate = (str, n = 80) =>
  str?.length > n ? str.slice(0, n) + '...' : str || ''

// ── Image URL helper ──────────────────────────────────────────────────────
export const imgUrl = (path) => {
  if (!path) return null
  if (path.startsWith('http')) return path
  const base = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1')
    .replace('/api/v1', '')
  return `${base}/storage/${path}`
}