import { useEffect, useState, useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api from '../../services/api'
import { formatRupiah, MOTIF_LABELS, PRODUCT_TYPE_LABELS } from '../../utils/helpers'
import { SlidersHorizontal, Star, Search, X, ChevronDown, ChevronUp } from 'lucide-react'

const FABRIC_IMGS = [
  'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=400&q=75',
  'https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?w=400&q=75',
  'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=400&q=75',
  'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=75',
  'https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?w=400&q=75',
  'https://images.unsplash.com/photo-1571945192237-4734538952d8?w=400&q=75',
]

const SORT_OPTIONS = [
  { value:'latest',      label:'Terbaru' },
  { value:'popular',     label:'Terpopuler' },
  { value:'best_seller', label:'Terlaris' },
  { value:'price_asc',   label:'Harga Terendah' },
  { value:'price_desc',  label:'Harga Tertinggi' },
  { value:'rating',      label:'Rating Tertinggi' },
]

// ── Product card ─────────────────────────────────────────────────────────
const ProductCard = ({ product, index }) => {
  const img = product.images?.find(i => i.is_primary)?.url
    || product.images?.[0]?.url
    || FABRIC_IMGS[index % FABRIC_IMGS.length]

  return (
    <Link to={`/products/${product.slug}`} className="card-product group">
      <div className="relative overflow-hidden" style={{aspectRatio:'4/3', background:'var(--c-sand-200)'}}>
        <img src={img} alt={product.name} className="card-product__img"
          onError={e => { e.target.src = FABRIC_IMGS[index % FABRIC_IMGS.length] }}/>
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5">
          <span className="badge badge-gold">Handmade</span>
          {product.is_custom_order && <span className="badge badge-brown">Custom</span>}
        </div>
        {/* Hover overlay */}
        <div className="absolute inset-x-0 bottom-0 h-0 group-hover:h-12 transition-all duration-300 overflow-hidden
          flex items-center justify-center"
          style={{background:'linear-gradient(0deg, rgba(92,64,51,0.85) 0%, transparent 100%)'}}>
          <span className="text-white text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-200"
            style={{fontFamily:'var(--font-body)'}}>
            Lihat Detail →
          </span>
        </div>
      </div>
      <div className="p-4">
        <p className="text-xs truncate mb-0.5" style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
          {product.shop?.name}
        </p>
        <h3 className="text-sm font-medium line-clamp-2 mb-2"
          style={{color:'var(--c-brown-800)', fontFamily:'var(--font-body)', lineHeight:1.4}}>
          {product.name}
        </h3>
        <div className="flex items-center gap-1 mb-3">
          {[1,2,3,4,5].map(s => (
            <Star key={s} size={11}
              fill={s <= Math.round(product.rating_avg||0) ? '#D4A017' : 'none'}
              stroke={s <= Math.round(product.rating_avg||0) ? '#D4A017' : '#C9AD93'}
              strokeWidth={1.5}/>
          ))}
          <span className="text-xs" style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)'}}>
            ({product.rating_count || 0})
          </span>
        </div>
        <div className="flex items-baseline gap-1.5">
          <p className="font-semibold text-base" style={{color:'var(--c-brown-700)', fontFamily:'var(--font-body)'}}>
            {formatRupiah(product.base_price)}
          </p>
          {product.max_price > product.base_price && (
            <span className="text-xs" style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
              - {formatRupiah(product.max_price)}
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}

// ── Filter section ────────────────────────────────────────────────────────
const FilterSection = ({ title, children, defaultOpen = true }) => {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border-b pb-4 mb-4" style={{borderColor:'var(--c-sand-300)'}}>
      <button onClick={() => setOpen(v => !v)}
        className="flex items-center justify-between w-full mb-3">
        <span className="text-sm font-semibold" style={{color:'var(--c-brown-700)', fontFamily:'var(--font-body)'}}>
          {title}
        </span>
        {open ? <ChevronUp size={15} style={{color:'var(--c-brown-400)'}}/> : <ChevronDown size={15} style={{color:'var(--c-brown-400)'}}/>}
      </button>
      {open && children}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────
export default function ProductListPage() {
  const [searchParams] = useSearchParams()
  const [products,   setProducts]   = useState([])
  const [categories, setCategories] = useState([])
  const [loading,    setLoading]    = useState(true)
  const [meta,       setMeta]       = useState({})
  const [showFilter, setShowFilter] = useState(false)

  const [filters, setFilters] = useState({
    search:         searchParams.get('search') || '',
    motif_category: searchParams.get('motif_category') || '',
    product_type:   searchParams.get('product_type') || '',
    category_id:    searchParams.get('category_id') || '',
    min_price:      '',
    max_price:      '',
    sort:           'latest',
    page:           1,
  })

  useEffect(() => {
    api.get('/categories').then(r => setCategories(r.data.data || []))
  }, [])

  const fetchProducts = useCallback(() => {
    setLoading(true)
    const params = Object.fromEntries(Object.entries(filters).filter(([,v]) => v !== '' && v !== 1))
    api.get('/products', { params: { ...params, per_page: 12 } })
      .then(r => { setProducts(r.data.data || []); setMeta(r.data.meta || {}) })
      .finally(() => setLoading(false))
  }, [filters])

  useEffect(() => { fetchProducts() }, [fetchProducts])

  const set = (key, val) => setFilters(f => ({ ...f, [key]: val, page: 1 }))
  const clearAll = () => setFilters({
    search:'', motif_category:'', product_type:'', category_id:'',
    min_price:'', max_price:'', sort:'latest', page:1,
  })

  const activeCount = [filters.motif_category, filters.product_type, filters.category_id, filters.min_price, filters.max_price]
    .filter(Boolean).length

  return (
    <div style={{background:'var(--c-sand-100)', minHeight:'100vh'}}>

      {/* ── Page header ──────────────────────────────────────────── */}
      <div style={{background:'var(--c-brown-800)'}}>
        <div className="divider-gold"/>
        <div className="max-w-7xl mx-auto px-6 py-8">
          <p className="section-label text-gold-400 mb-1" style={{color:'var(--c-gold-400)'}}>Koleksi Lengkap</p>
          <h1 className="font-display text-3xl font-semibold text-white">Katalog Sasirangan</h1>
          <p className="text-sm mt-1" style={{color:'rgba(255,255,255,0.55)', fontFamily:'var(--font-body)'}}>
            {meta.total ? `${meta.total} produk tersedia` : 'Temukan produk Sasirangan autentik'}
          </p>
        </div>
        <div className="divider-gold"/>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* ── Search + Sort bar ──────────────────────────────────── */}
        <div className="flex flex-col md:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2"
              style={{color:'var(--c-brown-300)'}}/>
            <input
              value={filters.search}
              onChange={e => set('search', e.target.value)}
              placeholder="Cari motif, nama produk, toko..."
              className="input pl-11 h-11"
              style={{background:'white'}}
            />
          </div>
          <button
            onClick={() => setShowFilter(v => !v)}
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-full font-medium text-sm transition-all"
            style={{
              background: showFilter || activeCount ? 'var(--c-brown-700)' : 'white',
              color: showFilter || activeCount ? 'white' : 'var(--c-brown-700)',
              border: `1.5px solid ${showFilter || activeCount ? 'var(--c-brown-700)' : 'var(--c-brown-200)'}`,
              fontFamily:'var(--font-body)',
            }}>
            <SlidersHorizontal size={16}/>
            Filter {activeCount > 0 && `(${activeCount})`}
          </button>
          <select
            value={filters.sort}
            onChange={e => set('sort', e.target.value)}
            className="input h-11 w-auto cursor-pointer"
            style={{background:'white', width:'auto', paddingRight:'2rem'}}>
            {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>

        <div className="flex gap-6">
          {/* ── Filter sidebar (desktop) ──────────────────────── */}
          <aside className={`flex-shrink-0 transition-all duration-200 ${showFilter ? 'w-56' : 'w-0 overflow-hidden'}`}>
            {showFilter && (
              <div className="card p-5 sticky top-24">
                <div className="flex items-center justify-between mb-5">
                  <span className="font-display font-semibold" style={{color:'var(--c-brown-800)'}}>Filter</span>
                  {activeCount > 0 && (
                    <button onClick={clearAll} className="text-xs flex items-center gap-1"
                      style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)'}}>
                      <X size={12}/> Hapus
                    </button>
                  )}
                </div>

                <FilterSection title="Motif Sasirangan">
                  <div className="space-y-1.5">
                    {Object.entries(MOTIF_LABELS).map(([k,v]) => (
                      <label key={k} className="flex items-center gap-2.5 cursor-pointer group">
                        <input type="radio" name="motif" value={k}
                          checked={filters.motif_category === k}
                          onChange={() => set('motif_category', filters.motif_category === k ? '' : k)}
                          className="accent-brown-700 flex-shrink-0"/>
                        <span className="text-sm transition-colors group-hover:text-brown-700"
                          style={{
                            color: filters.motif_category === k ? 'var(--c-brown-700)' : 'var(--c-brown-500)',
                            fontFamily:'var(--font-body)',
                            fontWeight: filters.motif_category === k ? 600 : 400,
                          }}>
                          {v}
                        </span>
                      </label>
                    ))}
                  </div>
                </FilterSection>

                <FilterSection title="Jenis Produk">
                  <div className="space-y-1.5">
                    {Object.entries(PRODUCT_TYPE_LABELS).map(([k,v]) => (
                      <label key={k} className="flex items-center gap-2.5 cursor-pointer">
                        <input type="radio" name="type" value={k}
                          checked={filters.product_type === k}
                          onChange={() => set('product_type', filters.product_type === k ? '' : k)}
                          className="accent-brown-700 flex-shrink-0"/>
                        <span className="text-sm" style={{
                          color: filters.product_type === k ? 'var(--c-brown-700)' : 'var(--c-brown-500)',
                          fontFamily:'var(--font-body)',
                          fontWeight: filters.product_type === k ? 600 : 400,
                        }}>{v}</span>
                      </label>
                    ))}
                  </div>
                </FilterSection>

                <FilterSection title="Rentang Harga" defaultOpen={false}>
                  <div className="space-y-2">
                    <input type="number" placeholder="Harga minimum"
                      value={filters.min_price}
                      onChange={e => set('min_price', e.target.value)}
                      className="input text-sm py-2"/>
                    <input type="number" placeholder="Harga maksimum"
                      value={filters.max_price}
                      onChange={e => set('max_price', e.target.value)}
                      className="input text-sm py-2"/>
                  </div>
                </FilterSection>
              </div>
            )}
          </aside>

          {/* ── Product grid ──────────────────────────────────── */}
          <div className="flex-1 min-w-0">
            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {Array(12).fill(0).map((_,i) => (
                  <div key={i} className="card-product">
                    <div className="skeleton" style={{aspectRatio:'4/3'}}/>
                    <div className="p-4 space-y-2">
                      <div className="skeleton h-3 w-1/2"/>
                      <div className="skeleton h-4 w-full"/>
                      <div className="skeleton h-4 w-3/4"/>
                      <div className="skeleton h-5 w-1/3 mt-1"/>
                    </div>
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-5xl mb-4">🧵</div>
                <h3 className="font-display text-xl font-semibold mb-2" style={{color:'var(--c-brown-700)'}}>
                  Produk Tidak Ditemukan
                </h3>
                <p className="text-sm mb-4" style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)'}}>
                  Coba ubah kata kunci atau filter pencarian
                </p>
                <button onClick={clearAll} className="btn-outline text-sm">
                  Reset Filter
                </button>
              </div>
            ) : (
              <>
                <div className={`grid gap-4 ${showFilter ? 'grid-cols-2 md:grid-cols-3' : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4'}`}>
                  {products.map((p, i) => <ProductCard key={p.id} product={p} index={i}/>)}
                </div>

                {/* Pagination */}
                {meta.last_page > 1 && (
                  <div className="flex justify-center gap-2 mt-8">
                    {Array.from({ length: meta.last_page }, (_, i) => i + 1).map(p => (
                      <button key={p}
                        onClick={() => setFilters(f => ({ ...f, page: p }))}
                        className="w-9 h-9 rounded-xl text-sm font-medium transition-all"
                        style={{
                          background: filters.page === p ? 'var(--c-brown-700)' : 'white',
                          color: filters.page === p ? 'white' : 'var(--c-brown-600)',
                          border: `1.5px solid ${filters.page === p ? 'var(--c-brown-700)' : 'var(--c-brown-200)'}`,
                          fontFamily: 'var(--font-body)',
                        }}>
                        {p}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}