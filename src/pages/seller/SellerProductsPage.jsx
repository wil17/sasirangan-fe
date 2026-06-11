import { useState, useEffect } from 'react'
import api from '../../services/api'
import { formatRupiah } from '../../utils/helpers'
import {
  Plus, X, Edit2, Trash2, Package, Search,
  ChevronLeft, ChevronRight, AlertTriangle,
  CheckCircle, Image as ImageIcon, Layers
} from 'lucide-react'

// ── Constants ─────────────────────────────────────────────────────────────
const MOTIF_CATEGORIES = [
  { value: 'kembang',        label: 'Kembang' },
  { value: 'geometris',      label: 'Geometris' },
  { value: 'banjar_classic', label: 'Banjar Classic' },
  { value: 'naga_balimbur',  label: 'Naga Balimbur' },
  { value: 'hiris_pudak',    label: 'Hiris Pudak' },
  { value: 'tampuk_manggis', label: 'Tampuk Manggis' },
  { value: 'daun_jeruju',    label: 'Daun Jeruju' },
  { value: 'awan_berarak',   label: 'Awan Berarak' },
  { value: 'iris_pudak',     label: 'Iris Pudak' },
  { value: 'custom',         label: 'Custom' },
]

const PRODUCT_TYPES = [
  { value: 'kain_mentah',  label: 'Kain Mentah' },
  { value: 'baju',         label: 'Baju' },
  { value: 'baju_couple',  label: 'Baju Couple' },
  { value: 'sarung',       label: 'Sarung' },
  { value: 'mukena',       label: 'Mukena' },
  { value: 'tas',          label: 'Tas' },
  { value: 'selendang',    label: 'Selendang' },
  { value: 'kerudung',     label: 'Kerudung' },
  { value: 'aksesoris',    label: 'Aksesoris' },
  { value: 'lainnya',      label: 'Lainnya' },
]

const emptyForm = {
  name: '', description: '', product_story: '',
  category_id: '', motif: '', motif_category: '',
  product_type: 'kain_mentah',
  base_price: '', weight: '', min_order: 1,
  is_custom_order: false, status: 'active',
  variants: [{ color: '', color_hex: '#8C5A2B', size: '', price: '', stock: '' }],
}

// ── Status badge ──────────────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
  const map = {
    active:   { label: 'Aktif',    cls: 'badge-green' },
    inactive: { label: 'Nonaktif', cls: 'badge-red' },
    draft:    { label: 'Draft',    cls: 'badge-amber' },
  }
  const { label, cls } = map[status] || map.draft
  return <span className={`badge ${cls}`}>{label}</span>
}

// ── Form field helpers ────────────────────────────────────────────────────
const Label = ({ children, required }) => (
  <label
    className="block text-xs font-semibold mb-1.5 uppercase tracking-wide"
    style={{ color: 'var(--c-brown-500)', fontFamily: 'var(--font-body)' }}
  >
    {children}{required && <span className="text-red-400 ml-0.5">*</span>}
  </label>
)

const FormInput = ({ label, required, ...props }) => (
  <div>
    {label && <Label required={required}>{label}</Label>}
    <input className="input" {...props} />
  </div>
)

const FormSelect = ({ label, required, children, ...props }) => (
  <div>
    {label && <Label required={required}>{label}</Label>}
    <select className="input cursor-pointer" {...props}>{children}</select>
  </div>
)

const FormTextarea = ({ label, required, ...props }) => (
  <div>
    {label && <Label required={required}>{label}</Label>}
    <textarea className="input resize-none" {...props} />
  </div>
)

// ── Empty state ───────────────────────────────────────────────────────────
const EmptyProducts = ({ onCreate }) => (
  <div
    className="flex flex-col items-center justify-center py-20 text-center"
    style={{ animation: 'fadeUp 0.5s ease both' }}
  >
    <div
      className="w-20 h-20 rounded-3xl flex items-center justify-center mb-5"
      style={{ background: 'var(--c-sand-200)' }}
    >
      <Package size={36} style={{ color: 'var(--c-brown-300)' }} />
    </div>
    <h3 className="font-display text-xl font-semibold mb-2" style={{ color: 'var(--c-brown-700)' }}>
      Belum Ada Produk
    </h3>
    <p className="text-sm mb-6 max-w-xs" style={{ color: 'var(--c-brown-400)', fontFamily: 'var(--font-body)' }}>
      Mulai tambah produk Sasirangan pertama Anda dan tampilkan ke ribuan pembeli
    </p>
    <button onClick={onCreate} className="btn-gold flex items-center gap-2">
      <Plus size={16} /> Tambah Produk Pertama
    </button>
  </div>
)

// ── Product card ──────────────────────────────────────────────────────────
const ProductCard = ({ product, onEdit, onDelete }) => {
  const img = product.images?.[0]?.image_url || product.images?.[0]?.url

  return (
    <div
      className="card overflow-hidden group"
      style={{ animation: 'fadeUp 0.4s ease both' }}
    >
      {/* Image */}
      <div
        className="relative overflow-hidden"
        style={{ aspectRatio: '4/3', background: 'var(--c-sand-200)' }}
      >
        {img ? (
          <img
            src={img} alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2">
            <ImageIcon size={28} style={{ color: 'var(--c-brown-200)' }} />
            <span className="text-xs" style={{ color: 'var(--c-brown-300)', fontFamily: 'var(--font-body)' }}>
              Belum ada foto
            </span>
          </div>
        )}

        {/* Status badge top right */}
        <div className="absolute top-3 right-3">
          <StatusBadge status={product.status} />
        </div>

        {/* Custom order badge */}
        {product.is_custom_order && (
          <div className="absolute top-3 left-3">
            <span className="badge badge-brown">Custom</span>
          </div>
        )}

        {/* Action overlay on hover */}
        <div className="absolute inset-0 flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
          style={{ background: 'rgba(42,27,18,0.6)', backdropFilter: 'blur(2px)' }}>
          <button
            onClick={() => onEdit(product)}
            className="w-10 h-10 rounded-full flex items-center justify-center transition-transform hover:scale-110"
            style={{ background: 'white' }}
          >
            <Edit2 size={15} style={{ color: 'var(--c-brown-700)' }} />
          </button>
          <button
            onClick={() => onDelete(product.id)}
            className="w-10 h-10 rounded-full flex items-center justify-center transition-transform hover:scale-110"
            style={{ background: '#FEF2F2' }}
          >
            <Trash2 size={15} style={{ color: '#DC2626' }} />
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="p-4">
        <h3
          className="text-sm font-semibold line-clamp-2 mb-1.5 leading-snug"
          style={{ color: 'var(--c-brown-800)', fontFamily: 'var(--font-body)' }}
        >
          {product.name}
        </h3>

        <div className="flex items-center gap-2 mb-3">
          <p className="font-semibold text-sm" style={{ color: 'var(--c-brown-700)', fontFamily: 'var(--font-body)' }}>
            {formatRupiah(product.base_price)}
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--c-brown-400)', fontFamily: 'var(--font-body)' }}>
          {product.category?.name && (
            <span
              className="px-2 py-0.5 rounded-full"
              style={{ background: 'var(--c-sand-200)' }}
            >
              {product.category.name}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Layers size={11} /> {product.variants?.length || 0} varian
          </span>
          {product.rating_avg && (
            <span>⭐ {Number(product.rating_avg).toFixed(1)}</span>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Variant row ───────────────────────────────────────────────────────────
const VariantRow = ({ variant, index, onChange, onRemove, canRemove }) => (
  <div
    className="p-3.5 rounded-2xl"
    style={{ background: 'var(--c-sand-100)', border: '1.5px solid var(--c-sand-200)' }}
  >
    <div className="flex items-center justify-between mb-3">
      <span className="text-xs font-semibold" style={{ color: 'var(--c-brown-500)', fontFamily: 'var(--font-body)' }}>
        Varian {index + 1}
      </span>
      {canRemove && (
        <button
          onClick={() => onRemove(index)}
          className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-red-50 transition-colors"
          style={{ color: '#DC2626' }}
        >
          <X size={13} />
        </button>
      )}
    </div>
    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
      <div>
        <Label>Warna</Label>
        <input
          value={variant.color}
          onChange={e => onChange(index, 'color', e.target.value)}
          className="input text-xs py-2"
          placeholder="Merah Bata"
        />
      </div>
      <div className="flex flex-col">
        <Label>Kode</Label>
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={variant.color_hex}
            onChange={e => onChange(index, 'color_hex', e.target.value)}
            className="h-10 w-12 rounded-xl border-0 cursor-pointer p-0.5"
            style={{ border: '1.5px solid var(--c-brown-200)' }}
          />
          <span className="text-xs font-mono" style={{ color: 'var(--c-brown-400)' }}>{variant.color_hex}</span>
        </div>
      </div>
      <div>
        <Label>Ukuran</Label>
        <input
          value={variant.size}
          onChange={e => onChange(index, 'size', e.target.value)}
          className="input text-xs py-2"
          placeholder="M / 2x3m"
        />
      </div>
      <div>
        <Label required>Harga (Rp)</Label>
        <input
          type="number"
          value={variant.price}
          onChange={e => onChange(index, 'price', e.target.value)}
          className="input text-xs py-2"
          placeholder="150000"
        />
      </div>
      <div>
        <Label required>Stok</Label>
        <input
          type="number"
          value={variant.stock}
          onChange={e => onChange(index, 'stock', e.target.value)}
          className="input text-xs py-2"
          placeholder="10"
        />
      </div>
    </div>
  </div>
)

// ══════════════════════════════════════════════════════════════════════════
export default function SellerProductsPage() {
  const [products,   setProducts]   = useState([])
  const [categories, setCategories] = useState([])
  const [loading,    setLoading]    = useState(true)
  const [showModal,  setShowModal]  = useState(false)
  const [editId,     setEditId]     = useState(null)
  const [form,       setForm]       = useState(emptyForm)
  const [saving,     setSaving]     = useState(false)
  const [error,      setError]      = useState('')
  const [deleteId,   setDeleteId]   = useState(null)
  const [page,       setPage]       = useState(1)
  const [meta,       setMeta]       = useState(null)
  const [search,     setSearch]     = useState('')

  useEffect(() => { fetchProducts(); fetchCategories() }, [page])

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const res = await api.get(`/seller/products?page=${page}`)
      setProducts(res.data.data || [])
      setMeta(res.data.meta)
    } catch {/* silent */}
    setLoading(false)
  }

  const fetchCategories = async () => {
    try {
      const res = await api.get('/categories')
      setCategories(res.data.data || res.data)
    } catch {/* silent */}
  }

  const openCreate = () => {
    setEditId(null); setForm(emptyForm); setError(''); setShowModal(true)
  }

  const openEdit = p => {
    setEditId(p.id)
    setForm({
      name: p.name, description: p.description || '',
      product_story: p.product_story || '',
      category_id: p.category?.id || '', motif: p.motif || '',
      motif_category: p.motif_category || '',
      product_type: p.product_type || 'kain_mentah',
      base_price: p.base_price, weight: p.weight || '',
      min_order: p.min_order || 1,
      is_custom_order: p.is_custom_order || false,
      status: p.status || 'active',
      variants: p.variants?.length
        ? p.variants.map(v => ({ color: v.color||'', color_hex: v.color_hex||'#8C5A2B', size: v.size||'', price: v.price, stock: v.stock }))
        : [{ color:'', color_hex:'#8C5A2B', size:'', price:'', stock:'' }],
    })
    setError(''); setShowModal(true)
  }

  const handleSave = async () => {
    setError(''); setSaving(true)
    try {
      if (editId) await api.put(`/seller/products/${editId}`, form)
      else        await api.post('/seller/products', form)
      setShowModal(false); fetchProducts()
    } catch (e) {
      const errors = e.response?.data?.errors
      if (errors) setError(Object.values(errors).flat().join(', '))
      else        setError(e.response?.data?.message || 'Gagal menyimpan produk')
    }
    setSaving(false)
  }

  const handleDelete = async id => {
    try { await api.delete(`/seller/products/${id}`); setDeleteId(null); fetchProducts() }
    catch {/* silent */}
  }

  const setVariant = (i, field, val) => {
    setForm(f => { const v=[...f.variants]; v[i]={...v[i],[field]:val}; return {...f, variants:v} })
  }
  const addVariant = () => setForm(f => ({...f, variants:[...f.variants, {color:'',color_hex:'#8C5A2B',size:'',price:'',stock:''}]}))
  const removeVariant = i => setForm(f => ({...f, variants: f.variants.filter((_,idx)=>idx!==i)}))

  const filteredProducts = products.filter(p =>
    !search || p.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>

      {/* ── Header ─────────────────────────────────────────────────── */}
      <div
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6"
        style={{ animation: 'fadeUp 0.4s ease both' }}
      >
        <div>
          <p className="section-label mb-1">Manajemen</p>
          <h1 className="font-display text-2xl font-semibold" style={{ color: 'var(--c-brown-800)' }}>
            Kelola Produk
          </h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--c-brown-400)', fontFamily: 'var(--font-body)' }}>
            {meta?.total || 0} produk terdaftar
          </p>
        </div>
        <button onClick={openCreate} className="btn-gold flex items-center gap-2 self-start sm:self-auto">
          <Plus size={16} /> Tambah Produk
        </button>
      </div>

      {/* ── Search bar ─────────────────────────────────────────────── */}
      {products.length > 0 && (
        <div className="relative mb-6" style={{ animation: 'fadeUp 0.4s ease 0.05s both' }}>
          <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: 'var(--c-brown-300)' }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Cari nama produk..."
            className="input pl-11 h-11"
            style={{ background: 'white' }}
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-4 top-1/2 -translate-y-1/2"
              style={{ color: 'var(--c-brown-300)' }}
            >
              <X size={14} />
            </button>
          )}
        </div>
      )}

      {/* ── Product grid ───────────────────────────────────────────── */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {Array(6).fill(0).map((_, i) => (
            <div key={i} className="card overflow-hidden">
              <div className="skeleton" style={{ aspectRatio: '4/3' }} />
              <div className="p-4 space-y-2">
                <div className="skeleton h-4 w-3/4" />
                <div className="skeleton h-3 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <EmptyProducts onCreate={openCreate} />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {filteredProducts.map(p => (
              <ProductCard key={p.id} product={p} onEdit={openEdit} onDelete={setDeleteId} />
            ))}
          </div>

          {/* Pagination */}
          {meta && meta.last_page > 1 && (
            <div className="flex items-center justify-center gap-2 mt-8">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="w-9 h-9 rounded-xl flex items-center justify-center disabled:opacity-40 transition-colors"
                style={{ background: 'white', border: '1.5px solid var(--c-brown-200)' }}
              >
                <ChevronLeft size={16} style={{ color: 'var(--c-brown-600)' }} />
              </button>
              {Array.from({ length: meta.last_page }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className="w-9 h-9 rounded-xl text-sm font-semibold transition-all"
                  style={{
                    background: page === p ? 'var(--c-brown-700)' : 'white',
                    color: page === p ? 'white' : 'var(--c-brown-600)',
                    border: `1.5px solid ${page === p ? 'var(--c-brown-700)' : 'var(--c-brown-200)'}`,
                    fontFamily: 'var(--font-body)',
                  }}
                >
                  {p}
                </button>
              ))}
              <button
                onClick={() => setPage(p => Math.min(meta.last_page, p + 1))}
                disabled={page === meta.last_page}
                className="w-9 h-9 rounded-xl flex items-center justify-center disabled:opacity-40 transition-colors"
                style={{ background: 'white', border: '1.5px solid var(--c-brown-200)' }}
              >
                <ChevronRight size={16} style={{ color: 'var(--c-brown-600)' }} />
              </button>
            </div>
          )}
        </>
      )}

      {/* ══════════════════════════════════════════════════════════
          DELETE CONFIRM DIALOG
      ══════════════════════════════════════════════════════════ */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(42,27,18,0.6)', backdropFilter: 'blur(4px)' }}>
          <div
            className="card p-6 w-full max-w-sm"
            style={{ animation: 'scaleIn 0.2s ease both' }}
          >
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4"
              style={{ background: '#FEF2F2' }}
            >
              <AlertTriangle size={22} style={{ color: '#DC2626' }} />
            </div>
            <h3 className="font-display text-lg font-semibold text-center mb-2" style={{ color: 'var(--c-brown-800)' }}>
              Hapus Produk?
            </h3>
            <p className="text-sm text-center mb-6" style={{ color: 'var(--c-brown-400)', fontFamily: 'var(--font-body)' }}>
              Tindakan ini tidak dapat dibatalkan. Produk akan dihapus permanen.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="flex-1 btn-ghost border"
                style={{ border: '1.5px solid var(--c-brown-200)' }}
              >
                Batal
              </button>
              <button
                onClick={() => handleDelete(deleteId)}
                className="flex-1 py-2.5 rounded-full text-sm font-semibold text-white transition-all hover:opacity-90"
                style={{ background: '#DC2626', fontFamily: 'var(--font-body)' }}
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          ADD / EDIT MODAL
      ══════════════════════════════════════════════════════════ */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          style={{ background: 'rgba(42,27,18,0.65)', backdropFilter: 'blur(4px)' }}
        >
          <div
            className="bg-white w-full sm:max-w-2xl sm:rounded-3xl rounded-t-3xl max-h-[92vh] flex flex-col overflow-hidden"
            style={{ animation: 'fadeUp 0.3s ease both', boxShadow: '0 24px 80px rgba(42,27,18,0.3)' }}
          >
            {/* Modal header */}
            <div
              className="flex items-center justify-between px-6 py-4 flex-shrink-0 border-b"
              style={{ borderColor: 'var(--c-sand-200)' }}
            >
              <div>
                <p className="section-label text-xs">
                  {editId ? 'Edit Produk' : 'Produk Baru'}
                </p>
                <h2 className="font-display text-xl font-semibold" style={{ color: 'var(--c-brown-800)' }}>
                  {editId ? 'Edit Detail Produk' : 'Tambah Produk Baru'}
                </h2>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-sand-100 transition-colors"
                style={{ color: 'var(--c-brown-400)' }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Scrollable body */}
            <div className="overflow-y-auto flex-1 px-6 py-5 space-y-5">
              {error && (
                <div
                  className="flex items-start gap-3 px-4 py-3 rounded-2xl"
                  style={{ background: '#FEF2F2', border: '1.5px solid #FECACA' }}
                >
                  <AlertTriangle size={16} style={{ color: '#DC2626', flexShrink: 0, marginTop: '1px' }} />
                  <p className="text-sm" style={{ color: '#991B1B', fontFamily: 'var(--font-body)' }}>{error}</p>
                </div>
              )}

              {/* Nama produk */}
              <FormInput
                label="Nama Produk" required
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="Kain Sasirangan Motif Kembang..."
              />

              {/* Kategori + Jenis */}
              <div className="grid grid-cols-2 gap-4">
                <FormSelect
                  label="Kategori" required
                  value={form.category_id}
                  onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))}
                >
                  <option value="">Pilih kategori</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </FormSelect>
                <FormSelect
                  label="Jenis Produk" required
                  value={form.product_type}
                  onChange={e => setForm(f => ({ ...f, product_type: e.target.value }))}
                >
                  {PRODUCT_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </FormSelect>
              </div>

              {/* Motif */}
              <div className="grid grid-cols-2 gap-4">
                <FormInput
                  label="Nama Motif"
                  value={form.motif}
                  onChange={e => setForm(f => ({ ...f, motif: e.target.value }))}
                  placeholder="Gigi Haruan"
                />
                <FormSelect
                  label="Kategori Motif"
                  value={form.motif_category}
                  onChange={e => setForm(f => ({ ...f, motif_category: e.target.value }))}
                >
                  <option value="">Pilih kategori motif</option>
                  {MOTIF_CATEGORIES.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                </FormSelect>
              </div>

              {/* Harga + Berat + Min Order */}
              <div className="grid grid-cols-3 gap-4">
                <FormInput
                  label="Harga Dasar (Rp)" required type="number"
                  value={form.base_price}
                  onChange={e => setForm(f => ({ ...f, base_price: e.target.value }))}
                  placeholder="150000"
                />
                <FormInput
                  label="Berat (gram)" required type="number"
                  value={form.weight}
                  onChange={e => setForm(f => ({ ...f, weight: e.target.value }))}
                  placeholder="300"
                />
                <FormInput
                  label="Min. Order" type="number"
                  value={form.min_order}
                  onChange={e => setForm(f => ({ ...f, min_order: e.target.value }))}
                />
              </div>

              {/* Status + Custom toggle */}
              <div className="grid grid-cols-2 gap-4">
                <FormSelect
                  label="Status"
                  value={form.status}
                  onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                >
                  <option value="active">Aktif</option>
                  <option value="inactive">Nonaktif</option>
                  <option value="draft">Draft</option>
                </FormSelect>

                <div className="flex flex-col justify-end pb-0.5">
                  <Label>Terima Custom Order</Label>
                  <button
                    onClick={() => setForm(f => ({ ...f, is_custom_order: !f.is_custom_order }))}
                    className="flex items-center gap-3 py-2.5 px-4 rounded-xl transition-all"
                    style={{
                      background: form.is_custom_order ? 'rgba(212,160,23,0.1)' : 'var(--c-sand-100)',
                      border: `1.5px solid ${form.is_custom_order ? 'var(--c-gold-400)' : 'var(--c-brown-200)'}`,
                    }}
                  >
                    <div
                      className="w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 transition-all"
                      style={{
                        background: form.is_custom_order ? 'var(--c-gold-400)' : 'white',
                        border: `1.5px solid ${form.is_custom_order ? 'var(--c-gold-400)' : 'var(--c-brown-200)'}`,
                      }}
                    >
                      {form.is_custom_order && <CheckCircle size={12} style={{ color: 'var(--c-brown-900)' }} />}
                    </div>
                    <span className="text-xs font-medium" style={{ color: 'var(--c-brown-600)', fontFamily: 'var(--font-body)' }}>
                      Ya, terima custom
                    </span>
                  </button>
                </div>
              </div>

              {/* Deskripsi */}
              <FormTextarea
                label="Deskripsi" required rows={3}
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                placeholder="Deskripsi produk Sasirangan Anda..."
              />

              {/* Cerita Produk */}
              <FormTextarea
                label="Cerita Produk" rows={3}
                value={form.product_story}
                onChange={e => setForm(f => ({ ...f, product_story: e.target.value }))}
                placeholder="Kisah di balik pembuatan produk ini..."
              />

              {/* Varian */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <Label required>Varian Produk</Label>
                  <button
                    onClick={addVariant}
                    className="flex items-center gap-1 text-xs font-semibold"
                    style={{ color: 'var(--c-brown-600)', fontFamily: 'var(--font-body)' }}
                  >
                    <Plus size={13} /> Tambah Varian
                  </button>
                </div>
                <div className="space-y-3">
                  {form.variants.map((v, i) => (
                    <VariantRow
                      key={i}
                      variant={v}
                      index={i}
                      onChange={setVariant}
                      onRemove={removeVariant}
                      canRemove={form.variants.length > 1}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Modal footer */}
            <div
              className="flex gap-3 px-6 py-4 flex-shrink-0 border-t"
              style={{ borderColor: 'var(--c-sand-200)', background: 'var(--c-sand-100)' }}
            >
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 btn-ghost border"
                style={{ border: '1.5px solid var(--c-brown-200)' }}
              >
                Batal
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 btn-primary disabled:opacity-60"
              >
                {saving ? 'Menyimpan...' : editId ? 'Simpan Perubahan' : 'Tambah Produk'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}