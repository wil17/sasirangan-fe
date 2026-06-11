import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import { formatRupiah } from '../../utils/helpers'
import { Heart, Star, ArrowRight, ShoppingBag, Trash2 } from 'lucide-react'

const FABRIC_FALLBACK = [
  'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=400&q=75',
  'https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?w=400&q=75',
  'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=400&q=75',
  'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=75',
]

// ── Empty State ───────────────────────────────────────────────────────────
const WishlistEmpty = () => (
  <div className="flex flex-col items-center justify-center py-20 text-center">
    <div className="relative w-24 h-24 rounded-full flex items-center justify-center mb-6"
      style={{background:'var(--c-brown-100)'}}>
      <Heart size={40} style={{color:'var(--c-brown-200)'}}/>
      <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full flex items-center justify-center"
        style={{background:'var(--c-sand-100)', border:'2px solid white'}}>
        <span style={{fontSize:'16px'}}>✨</span>
      </div>
    </div>
    <h2 className="font-display text-2xl font-semibold mb-2" style={{color:'var(--c-brown-700)'}}>
      Belum Ada Koleksi Tersimpan
    </h2>
    <p className="text-sm leading-relaxed mb-8 max-w-xs"
      style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)'}}>
      Temukan kain Sasirangan yang mencuri hatimu dan simpan di sini agar mudah ditemukan lagi.
    </p>
    <Link to="/products" className="btn-primary flex items-center gap-2">
      Jelajahi Katalog <ArrowRight size={16}/>
    </Link>
    <Link to="/products?is_custom_order=1"
      className="mt-3 text-sm flex items-center gap-1.5"
      style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)',
              textDecoration:'underline', textUnderlineOffset:'3px'}}>
      atau pesan produk custom →
    </Link>
  </div>
)

// ── Wishlist Card ─────────────────────────────────────────────────────────
const WishlistCard = ({ item, onRemove, index }) => {
  const p   = item.product || item
  const img = p.image || p.images?.[0]?.url || FABRIC_FALLBACK[index % FABRIC_FALLBACK.length]

  return (
    <div className="group rounded-2xl overflow-hidden transition-all duration-200 hover:shadow-warm"
      style={{
        background:'white',
        border:'1px solid var(--c-sand-200)',
        boxShadow:'0 2px 8px rgba(92,64,51,0.06)',
      }}>
      {/* Image */}
      <Link to={`/products/${p.slug}`} className="block relative overflow-hidden"
        style={{aspectRatio:'3/4', background:'var(--c-sand-200)'}}>
        <img src={img} alt={p.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={e => { e.target.src = FABRIC_FALLBACK[index % FABRIC_FALLBACK.length] }}/>

        {/* Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1">
          {p.is_custom_order && <span className="badge badge-brown">✎ Custom</span>}
          {p.sales_count > 50 && <span className="badge badge-green">★ Bestseller</span>}
        </div>

        {/* Remove wishlist button */}
        <button onClick={(e) => { e.preventDefault(); onRemove(item.id) }}
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center transition-all
            opacity-0 group-hover:opacity-100"
          style={{background:'rgba(255,255,255,0.92)', boxShadow:'0 2px 8px rgba(0,0,0,0.12)',
                  border:'1px solid var(--c-brown-200)'}}>
          <Heart size={14} fill="var(--c-brown-700)" color="var(--c-brown-700)"/>
        </button>

        {/* Unavailable overlay */}
        {p.status && p.status !== 'active' && (
          <div className="absolute inset-0 flex items-center justify-center"
            style={{background:'rgba(42,27,18,0.5)'}}>
            <span className="text-white text-xs font-bold px-3 py-1.5 rounded-full"
              style={{background:'rgba(0,0,0,0.5)', fontFamily:'var(--font-body)'}}>
              Tidak Tersedia
            </span>
          </div>
        )}
      </Link>

      {/* Info */}
      <div className="p-3.5">
        <p className="text-xs truncate mb-0.5" style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
          {p.shop?.name || 'Toko Sasirangan'}
        </p>
        <Link to={`/products/${p.slug}`}>
          <h3 className="text-sm font-medium line-clamp-2 mb-2 leading-snug hover:underline"
            style={{color:'var(--c-brown-800)', fontFamily:'var(--font-body)'}}>
            {p.name}
          </h3>
        </Link>

        {/* Rating */}
        {p.rating_avg > 0 && (
          <div className="flex items-center gap-1 mb-2">
            <div className="flex gap-0.5">
              {[1,2,3,4,5].map(s => (
                <Star key={s} size={10}
                  fill={s <= Math.round(p.rating_avg) ? '#D4A017' : 'none'}
                  stroke={s <= Math.round(p.rating_avg) ? '#D4A017' : '#C9AD93'}
                  strokeWidth={1.5}/>
              ))}
            </div>
            <span className="text-xs" style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
              ({p.rating_count || 0})
            </span>
          </div>
        )}

        <div className="flex items-center justify-between">
          <p className="font-bold text-sm" style={{color:'var(--c-brown-700)', fontFamily:'var(--font-body)'}}>
            {formatRupiah(p.base_price)}
          </p>
          {p.sales_count > 0 && (
            <span className="text-xs" style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
              {p.sales_count} terjual
            </span>
          )}
        </div>

        {/* CTA */}
        <Link to={`/products/${p.slug}`}
          className="mt-3 w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition-all"
          style={{
            background: p.status === 'active' ? 'var(--c-brown-100)' : 'var(--c-sand-200)',
            color: p.status === 'active' ? 'var(--c-brown-700)' : 'var(--c-brown-300)',
            fontFamily:'var(--font-body)',
            pointerEvents: p.status === 'active' ? 'auto' : 'none',
          }}
          onMouseEnter={e => { if (p.status === 'active') e.currentTarget.style.background = 'var(--c-brown-200)' }}
          onMouseLeave={e => { if (p.status === 'active') e.currentTarget.style.background = 'var(--c-brown-100)' }}>
          <ShoppingBag size={12}/>
          {p.status === 'active' ? 'Lihat Produk' : 'Tidak Tersedia'}
        </Link>
      </div>
    </div>
  )
}

// ── Skeleton ──────────────────────────────────────────────────────────────
const WishlistSkeleton = () => (
  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
    {[1,2,3,4,5,6,7,8].map(i => (
      <div key={i} className="rounded-2xl overflow-hidden" style={{border:'1px solid var(--c-sand-200)'}}>
        <div className="skeleton" style={{aspectRatio:'3/4'}}/>
        <div className="p-3.5 space-y-2">
          <div className="skeleton h-3 w-1/2 rounded"/>
          <div className="skeleton h-4 w-full rounded"/>
          <div className="skeleton h-4 w-3/4 rounded"/>
          <div className="skeleton h-8 w-full rounded-xl mt-2"/>
        </div>
      </div>
    ))}
  </div>
)

// ══════════════════════════════════════════════════════════════════════════
export default function WishlistPage() {
  const [wishlist, setWishlist] = useState([])
  const [loading,  setLoading]  = useState(true)

  useEffect(() => { fetchWishlist() }, [])

  const fetchWishlist = async () => {
    setLoading(true)
    try {
      const res = await api.get('/buyer/wishlist')
      setWishlist(res.data.data || [])
    } catch { /* silent */ }
    setLoading(false)
  }

  const remove = async (id) => {
    try {
      await api.delete(`/buyer/wishlist/${id}`)
      setWishlist(w => w.filter(i => i.id !== id))
    } catch { /* silent */ }
  }

  if (loading) return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="skeleton h-8 w-48 rounded mb-6"/>
      <WishlistSkeleton/>
    </div>
  )

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-semibold" style={{color:'var(--c-brown-800)'}}>
            Wishlist Saya
          </h1>
          {wishlist.length > 0 && (
            <p className="text-sm mt-0.5" style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)'}}>
              {wishlist.length} produk tersimpan
            </p>
          )}
        </div>
        {wishlist.length > 0 && (
          <Link to="/products" className="btn-outline text-sm flex items-center gap-1.5"
            style={{padding:'0.5rem 1.25rem'}}>
            Tambah Produk <ArrowRight size={14}/>
          </Link>
        )}
      </div>

      {wishlist.length === 0 ? (
        <WishlistEmpty/>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {wishlist.map((item, i) => (
            <WishlistCard key={item.id} item={item} onRemove={remove} index={i}/>
          ))}
        </div>
      )}
    </div>
  )
}