import { useState, useEffect, useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api from '../../services/api'
import { formatRupiah } from '../../utils/helpers'
import { Search, SlidersHorizontal, X, Star, ChevronDown, ArrowRight } from 'lucide-react'

// ── Konstanta ─────────────────────────────────────────────────────────────
const MOTIF_CONFIG = [
  { key:'',               emoji:'✦',  label:'Semua',          color:'#5C4033', bg:'var(--c-brown-700)' },
  { key:'kembang',        emoji:'🌸', label:'Kembang',        color:'#7A4E33', bg:'#F9E4D4' },
  { key:'geometris',      emoji:'◆',  label:'Geometris',      color:'#5C4033', bg:'#EDE4D4' },
  { key:'banjar_classic', emoji:'🏛', label:'Banjar Classic', color:'#7A5800', bg:'#FBF0C4' },
  { key:'naga_balimbur',  emoji:'🐉', label:'Naga Balimbur',  color:'#1A5C4A', bg:'#E8F4F0' },
  { key:'hiris_pudak',    emoji:'🌿', label:'Hiris Pudak',    color:'#3A5020', bg:'#EEF0E8' },
  { key:'awan_berarak',   emoji:'☁️', label:'Awan Berarak',   color:'#2A4070', bg:'#E8EFF9' },
  { key:'tampuk_manggis', emoji:'🍈', label:'Tampuk Manggis', color:'#5A2D7A', bg:'#F0E8F9' },
  { key:'daun_jeruju',    emoji:'🍃', label:'Daun Jeruju',    color:'#1A5040', bg:'#E0F0EC' },
  { key:'iris_pudak',     emoji:'🌾', label:'Iris Pudak',     color:'#6A4A1A', bg:'#F4EAD4' },
  { key:'custom',         emoji:'✎',  label:'Custom',         color:'#8A2020', bg:'#FAEAEA' },
]

const PRODUCT_TYPES = [
  { key:'',           label:'Semua Jenis' },
  { key:'kain_mentah',label:'Kain Mentah' },
  { key:'baju',       label:'Baju' },
  { key:'baju_couple',label:'Baju Couple' },
  { key:'sarung',     label:'Sarung' },
  { key:'mukena',     label:'Mukena' },
  { key:'tas',        label:'Tas' },
  { key:'selendang',  label:'Selendang' },
  { key:'kerudung',   label:'Kerudung' },
  { key:'aksesoris',  label:'Aksesoris' },
]

const SORT_OPTIONS = [
  { key:'latest',       label:'Terbaru' },
  { key:'price_asc',    label:'Harga: Termurah' },
  { key:'price_desc',   label:'Harga: Termahal' },
  { key:'rating',       label:'Rating Tertinggi' },
  { key:'best_selling', label:'Terlaris' },
]

const FABRIC_IMGS = [
  'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=400&q=75',
  'https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?w=400&q=75',
  'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=400&q=75',
  'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=75',
  'https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?w=400&q=75',
  'https://images.unsplash.com/photo-1571945192237-4734538952d8?w=400&q=75',
  'https://images.unsplash.com/photo-1520975954732-35dd22299614?w=400&q=75',
  'https://images.unsplash.com/photo-1582418702059-97ebafb35d09?w=400&q=75',
]

// ── Product card ──────────────────────────────────────────────────────────
const ProductCard = ({ product, index }) => {
  const img = product.images?.find(i => i.is_primary)?.url
    || product.images?.[0]?.url
    || product.images?.[0]?.image_url
    || FABRIC_IMGS[index % FABRIC_IMGS.length]

  return (
    <Link to={`/products/${product.slug}`}
      className="group rounded-2xl overflow-hidden transition-all duration-200 hover:shadow-warm block"
      style={{
        background: 'white',
        border: '1px solid var(--c-sand-200)',
        boxShadow: '0 2px 8px rgba(92,64,51,0.06)',
      }}>
      {/* Image */}
      <div className="relative overflow-hidden" style={{aspectRatio:'3/4', background:'var(--c-sand-200)'}}>
        <img src={img} alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={e => { e.target.src = FABRIC_IMGS[index % FABRIC_IMGS.length] }}/>

        {/* Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1">
          <span className="badge badge-gold">✦ Handmade</span>
          {product.is_custom_order && <span className="badge badge-brown">✎ Custom</span>}
          {product.sales_count > 50 && <span className="badge badge-green">★ Bestseller</span>}
        </div>

        {/* Wishlist */}
        <button
          onClick={e => e.preventDefault()}
          className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full flex items-center justify-center
            opacity-0 group-hover:opacity-100 transition-all duration-200"
          style={{background:'rgba(255,255,255,0.92)', border:'1px solid var(--c-brown-200)',
                  boxShadow:'0 2px 6px rgba(0,0,0,0.1)'}}>
          <Star size={12} style={{color:'var(--c-brown-400)'}}/>
        </button>

        {/* Hover overlay */}
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-center py-3
          translate-y-full group-hover:translate-y-0 transition-transform duration-300"
          style={{background:'linear-gradient(0deg, rgba(92,64,51,0.88) 0%, transparent 100%)'}}>
          <span className="text-white text-xs font-semibold" style={{fontFamily:'var(--font-body)'}}>
            Lihat Detail →
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="p-3.5">
        <p className="text-xs truncate mb-0.5" style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
          {product.shop?.name}
        </p>
        <h3 className="text-sm font-medium line-clamp-2 mb-1.5 leading-snug"
          style={{color:'var(--c-brown-800)', fontFamily:'var(--font-body)'}}>
          {product.name}
        </h3>

        {/* Rating */}
        {product.rating_avg > 0 && (
          <div className="flex items-center gap-1 mb-1.5">
            <div className="flex gap-0.5">
              {[1,2,3,4,5].map(s => (
                <Star key={s} size={10}
                  fill={s <= Math.round(product.rating_avg) ? '#D4A017' : 'none'}
                  stroke={s <= Math.round(product.rating_avg) ? '#D4A017' : '#C9AD93'}
                  strokeWidth={1.5}/>
              ))}
            </div>
            <span className="text-xs" style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
              ({product.rating_count || 0})
            </span>
          </div>
        )}

        <div className="flex items-end justify-between">
          <p className="font-bold text-sm" style={{color:'var(--c-brown-700)', fontFamily:'var(--font-body)'}}>
            {formatRupiah(product.base_price)}
          </p>
          {product.sales_count > 0 && (
            <span className="text-xs" style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
              {product.sales_count} terjual
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}

// ── Skeleton card ─────────────────────────────────────────────────────────
const SkeletonCard = () => (
  <div className="rounded-2xl overflow-hidden" style={{border:'1px solid var(--c-sand-200)'}}>
    <div className="skeleton" style={{aspectRatio:'3/4'}}/>
    <div className="p-3.5 space-y-2">
      <div className="skeleton h-3 w-1/2 rounded"/>
      <div className="skeleton h-4 w-full rounded"/>
      <div className="skeleton h-4 w-3/4 rounded"/>
      <div className="skeleton h-4 w-1/3 rounded mt-1"/>
    </div>
  </div>
)

// ── Empty state katalog ───────────────────────────────────────────────────
const CatalogEmpty = ({ onReset }) => (
  <div className="flex flex-col items-center justify-center py-20 text-center col-span-full">
    <div className="w-20 h-20 rounded-full flex items-center justify-center mb-5"
      style={{background:'var(--c-brown-100)'}}>
      <span style={{fontSize:'32px'}}>🧵</span>
    </div>
    <h3 className="font-display text-xl font-semibold mb-2" style={{color:'var(--c-brown-700)'}}>
      Produk Tidak Ditemukan
    </h3>
    <p className="text-sm mb-6 max-w-xs" style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)'}}>
      Tidak ada produk yang sesuai dengan filter yang dipilih. Coba ubah atau hapus filter.
    </p>
    <button onClick={onReset} className="btn-outline flex items-center gap-2">
      <X size={14}/> Hapus Semua Filter
    </button>
  </div>
)

// ── Active filter chip ────────────────────────────────────────────────────
const FilterChip = ({ label, onRemove }) => (
  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold"
    style={{
      background:'var(--c-brown-100)',
      color:'var(--c-brown-700)',
      border:'1px solid var(--c-brown-200)',
      fontFamily:'var(--font-body)',
    }}>
    {label}
    <button onClick={onRemove} style={{color:'var(--c-brown-400)'}}>
      <X size={11}/>
    </button>
  </div>
)

// ══════════════════════════════════════════════════════════════════════════
export default function ProductListPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  const [products,     setProducts]     = useState([])
  const [meta,         setMeta]         = useState(null)
  const [categories,   setCategories]   = useState([])
  const [loading,      setLoading]      = useState(true)
  const [showFilter,   setShowFilter]   = useState(false)

  // Filter state
  const [search,        setSearch]       = useState(searchParams.get('q') || '')
  const [motif,         setMotif]        = useState(searchParams.get('motif_category') || '')
  const [productType,   setProductType]  = useState(searchParams.get('product_type') || '')
  const [categoryId,    setCategoryId]   = useState(searchParams.get('category_id') || '')
  const [sort,          setSort]         = useState(searchParams.get('sort') || 'latest')
  const [customOnly,    setCustomOnly]   = useState(searchParams.get('is_custom_order') === '1')
  const [priceMin,      setPriceMin]     = useState(searchParams.get('price_min') || '')
  const [priceMax,      setPriceMax]     = useState(searchParams.get('price_max') || '')
  const [page,          setPage]         = useState(1)

  useEffect(() => {
    api.get('/categories').then(r => setCategories(r.data.data || [])).catch(() => {})
  }, [])

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, sort, per_page: 16 }
      if (search)      params.search         = search
      if (motif)       params.motif_category = motif
      if (productType) params.product_type   = productType
      if (categoryId)  params.category_id    = categoryId
      if (customOnly)  params.is_custom_order = 1
      if (priceMin)    params.price_min       = priceMin
      if (priceMax)    params.price_max       = priceMax

      const res = await api.get('/products', { params })
      setProducts(res.data.data || [])
      setMeta(res.data.meta || null)
    } catch { setProducts([]) }
    setLoading(false)
  }, [search, motif, productType, categoryId, sort, customOnly, priceMin, priceMax, page])

  useEffect(() => { fetchProducts() }, [fetchProducts])

  const resetFilters = () => {
    setSearch(''); setMotif(''); setProductType(''); setCategoryId('')
    setSort('latest'); setCustomOnly(false); setPriceMin(''); setPriceMax('')
    setPage(1); setSearchParams({})
  }

  const activeFilterCount = [
    motif, productType, categoryId,
    customOnly, priceMin, priceMax,
  ].filter(Boolean).length

  const inputStyle = {
    width:'100%', border:'1.5px solid var(--c-brown-200)', borderRadius:'12px',
    padding:'0.5rem 0.75rem', fontSize:'0.8125rem', background:'white',
    color:'var(--c-brown-800)', fontFamily:'var(--font-body)', outline:'none',
  }

  return (
    <div style={{background:'var(--c-sand-100)', minHeight:'100vh'}}>

      {/* ── Sticky top bar ──────────────────────────────────── */}
      <div className="sticky top-0 z-20 py-4 px-4 md:px-6"
        style={{
          background:'rgba(250,247,244,0.95)',
          backdropFilter:'blur(12px)',
          borderBottom:'1px solid var(--c-sand-200)',
        }}>
        <div className="max-w-7xl mx-auto">
          {/* Search + controls */}
          <div className="flex items-center gap-2 mb-4">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2"
                style={{color:'var(--c-brown-300)'}}/>
              <input
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1) }}
                placeholder="Cari motif, jenis, atau nama produk..."
                className="w-full pl-10 pr-10 py-2.5 rounded-full text-sm outline-none"
                style={{
                  background:'white', border:'1.5px solid var(--c-brown-200)',
                  color:'var(--c-brown-800)', fontFamily:'var(--font-body)',
                  boxShadow:'0 2px 8px rgba(92,64,51,0.06)',
                }}
                onFocus={e  => { e.target.style.borderColor = 'var(--c-brown-500)' }}
                onBlur={e   => { e.target.style.borderColor = 'var(--c-brown-200)' }}
              />
              {search && (
                <button onClick={() => setSearch('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2"
                  style={{color:'var(--c-brown-300)', background:'none', border:'none', cursor:'pointer'}}>
                  <X size={14}/>
                </button>
              )}
            </div>

            {/* Filter button */}
            <button onClick={() => setShowFilter(v => !v)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold transition-all relative"
              style={{
                background: showFilter ? 'var(--c-brown-700)' : 'white',
                color: showFilter ? 'white' : 'var(--c-brown-600)',
                border:`1.5px solid ${showFilter ? 'var(--c-brown-700)' : 'var(--c-brown-200)'}`,
                fontFamily:'var(--font-body)',
              }}>
              <SlidersHorizontal size={15}/>
              Filter
              {activeFilterCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full text-xs font-bold
                  flex items-center justify-center"
                  style={{background:'var(--c-gold-400)', color:'white', fontFamily:'var(--font-body)'}}>
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* Sort dropdown */}
            <div className="relative">
              <select value={sort} onChange={e => { setSort(e.target.value); setPage(1) }}
                className="pl-3 pr-8 py-2.5 rounded-full text-sm font-medium appearance-none outline-none cursor-pointer"
                style={{
                  background:'white', border:'1.5px solid var(--c-brown-200)',
                  color:'var(--c-brown-600)', fontFamily:'var(--font-body)',
                }}>
                {SORT_OPTIONS.map(o => <option key={o.key} value={o.key}>{o.label}</option>)}
              </select>
              <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{color:'var(--c-brown-400)'}}/>
            </div>

            {/* Result count */}
            {meta && (
              <p className="text-xs hidden md:block flex-shrink-0"
                style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)'}}>
                {meta.total} produk
              </p>
            )}
          </div>

          {/* ★ MOTIF FILTER VISUAL ★ */}
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {MOTIF_CONFIG.map(m => {
              const isActive = motif === m.key
              return (
                <button key={m.key}
                  onClick={() => { setMotif(m.key); setPage(1) }}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold
                    whitespace-nowrap transition-all flex-shrink-0"
                  style={{
                    background: isActive ? m.bg : 'white',
                    color: isActive ? m.color : 'var(--c-brown-400)',
                    border: isActive
                      ? `1.5px solid ${m.bg === 'var(--c-brown-700)' ? 'transparent' : m.color}20`
                      : '1.5px solid var(--c-sand-200)',
                    fontFamily:'var(--font-body)',
                    boxShadow: isActive ? '0 2px 8px rgba(92,64,51,0.12)' : 'none',
                    transform: isActive ? 'translateY(-1px)' : 'none',
                  }}>
                  <span style={{fontSize:'14px'}}>{m.emoji}</span>
                  {m.label}
                </button>
              )
            })}
          </div>

          {/* Custom order + active filter chips */}
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <button onClick={() => { setCustomOnly(v => !v); setPage(1) }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all"
              style={{
                background: customOnly ? 'var(--c-brown-100)' : 'white',
                color: customOnly ? 'var(--c-brown-700)' : 'var(--c-brown-400)',
                border:`1.5px solid ${customOnly ? 'var(--c-brown-300)' : 'var(--c-sand-200)'}`,
                fontFamily:'var(--font-body)',
              }}>
              <span>✎</span> Custom Order
            </button>

            {productType && (
              <FilterChip label={PRODUCT_TYPES.find(t => t.key === productType)?.label || productType}
                onRemove={() => { setProductType(''); setPage(1) }}/>
            )}
            {priceMin && <FilterChip label={`Min ${formatRupiah(priceMin)}`} onRemove={() => setPriceMin('')}/>}
            {priceMax && <FilterChip label={`Maks ${formatRupiah(priceMax)}`} onRemove={() => setPriceMax('')}/>}
            {activeFilterCount > 0 && (
              <button onClick={resetFilters}
                className="text-xs flex items-center gap-1"
                style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)',
                        background:'none', border:'none', cursor:'pointer',
                        textDecoration:'underline', textUnderlineOffset:'2px'}}>
                Hapus semua
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6">
        <div className="flex gap-6">

          {/* ── Sidebar filter (desktop) ──────────────────────── */}
          {showFilter && (
            <aside className="hidden md:flex flex-col gap-5 w-56 flex-shrink-0">
              <div className="rounded-2xl p-5 sticky top-36"
                style={{background:'white', border:'1px solid var(--c-sand-200)',
                        boxShadow:'0 2px 12px rgba(92,64,51,0.06)'}}>

                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-sm" style={{color:'var(--c-brown-800)', fontFamily:'var(--font-body)'}}>
                    Filter
                  </h3>
                  {activeFilterCount > 0 && (
                    <button onClick={resetFilters}
                      className="text-xs" style={{color:'var(--c-brown-400)', textDecoration:'underline', background:'none', border:'none', cursor:'pointer'}}>
                      Reset
                    </button>
                  )}
                </div>

                {/* Jenis Produk */}
                <div className="mb-4">
                  <p className="text-xs font-bold tracking-widest uppercase mb-2"
                    style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)'}}>
                    Jenis Produk
                  </p>
                  <div className="space-y-1">
                    {PRODUCT_TYPES.map(t => (
                      <button key={t.key}
                        onClick={() => { setProductType(t.key); setPage(1) }}
                        className="w-full text-left text-xs py-1.5 px-2.5 rounded-lg transition-all"
                        style={{
                          background: productType === t.key ? 'var(--c-brown-100)' : 'transparent',
                          color: productType === t.key ? 'var(--c-brown-800)' : 'var(--c-brown-500)',
                          fontFamily:'var(--font-body)',
                          fontWeight: productType === t.key ? 600 : 400,
                          border:'none', cursor:'pointer',
                        }}>
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="h-px mb-4" style={{background:'var(--c-sand-200)'}}/>

                {/* Kategori */}
                {categories.length > 0 && (
                  <div className="mb-4">
                    <p className="text-xs font-bold tracking-widest uppercase mb-2"
                      style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)'}}>
                      Kategori
                    </p>
                    <div className="space-y-1">
                      <button onClick={() => { setCategoryId(''); setPage(1) }}
                        className="w-full text-left text-xs py-1.5 px-2.5 rounded-lg"
                        style={{
                          background: !categoryId ? 'var(--c-brown-100)' : 'transparent',
                          color: !categoryId ? 'var(--c-brown-800)' : 'var(--c-brown-500)',
                          fontFamily:'var(--font-body)', fontWeight: !categoryId ? 600 : 400,
                          border:'none', cursor:'pointer',
                        }}>
                        Semua Kategori
                      </button>
                      {categories.map(c => (
                        <button key={c.id}
                          onClick={() => { setCategoryId(String(c.id)); setPage(1) }}
                          className="w-full text-left text-xs py-1.5 px-2.5 rounded-lg"
                          style={{
                            background: categoryId === String(c.id) ? 'var(--c-brown-100)' : 'transparent',
                            color: categoryId === String(c.id) ? 'var(--c-brown-800)' : 'var(--c-brown-500)',
                            fontFamily:'var(--font-body)',
                            fontWeight: categoryId === String(c.id) ? 600 : 400,
                            border:'none', cursor:'pointer',
                          }}>
                          {c.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="h-px mb-4" style={{background:'var(--c-sand-200)'}}/>

                {/* Harga */}
                <div>
                  <p className="text-xs font-bold tracking-widest uppercase mb-2"
                    style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)'}}>
                    Rentang Harga
                  </p>
                  <div className="space-y-2">
                    <input type="number" value={priceMin}
                      onChange={e => setPriceMin(e.target.value)}
                      placeholder="Harga minimum"
                      style={inputStyle}
                      onFocus={e  => { e.target.style.borderColor = 'var(--c-brown-500)' }}
                      onBlur={e   => { e.target.style.borderColor = 'var(--c-brown-200)' }}/>
                    <input type="number" value={priceMax}
                      onChange={e => setPriceMax(e.target.value)}
                      placeholder="Harga maksimum"
                      style={inputStyle}
                      onFocus={e  => { e.target.style.borderColor = 'var(--c-brown-500)' }}
                      onBlur={e   => { e.target.style.borderColor = 'var(--c-brown-200)' }}/>
                  </div>
                </div>
              </div>
            </aside>
          )}

          {/* ── Product grid ──────────────────────────────────── */}
          <div className="flex-1 min-w-0">
            <div className={`grid gap-4 ${
              showFilter
                ? 'grid-cols-2 md:grid-cols-3'
                : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4'
            }`}>
              {loading
                ? Array(16).fill(0).map((_, i) => <SkeletonCard key={i}/>)
                : products.length === 0
                  ? <CatalogEmpty onReset={resetFilters}/>
                  : products.map((p, i) => <ProductCard key={p.id} product={p} index={i}/>)
              }
            </div>

            {/* Pagination */}
            {meta && meta.last_page > 1 && (
              <div className="flex justify-center items-center gap-2 mt-10">
                <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page === 1}
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-sm transition-all disabled:opacity-40"
                  style={{border:'1.5px solid var(--c-brown-200)', background:'white',
                          color:'var(--c-brown-600)', cursor: page === 1 ? 'not-allowed' : 'pointer'}}>
                  ←
                </button>

                {Array.from({ length: meta.last_page }, (_, i) => i + 1)
                  .filter(p => p === 1 || p === meta.last_page || Math.abs(p - page) <= 2)
                  .reduce((acc, p, i, arr) => {
                    if (i > 0 && p - arr[i-1] > 1) acc.push('...')
                    acc.push(p)
                    return acc
                  }, [])
                  .map((p, i) => p === '...'
                    ? <span key={`e${i}`} className="w-9 text-center text-sm"
                        style={{color:'var(--c-brown-300)'}}>…</span>
                    : <button key={p} onClick={() => setPage(p)}
                        className="w-9 h-9 rounded-xl text-sm font-semibold transition-all"
                        style={{
                          background: page === p ? 'var(--c-brown-700)' : 'white',
                          color: page === p ? 'white' : 'var(--c-brown-600)',
                          border: `1.5px solid ${page === p ? 'var(--c-brown-700)' : 'var(--c-brown-200)'}`,
                          fontFamily:'var(--font-body)',
                        }}>
                        {p}
                      </button>
                  )
                }

                <button onClick={() => setPage(p => Math.min(meta.last_page, p+1))}
                  disabled={page === meta.last_page}
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-sm transition-all disabled:opacity-40"
                  style={{border:'1.5px solid var(--c-brown-200)', background:'white',
                          color:'var(--c-brown-600)', cursor: page === meta.last_page ? 'not-allowed' : 'pointer'}}>
                  →
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}