import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import useAuthStore from '../../store/authStore'
import api from '../../services/api'
import { formatRupiah } from '../../utils/helpers'
import {
  ShoppingBag, Zap, Heart, MessageCircle, Star,
  Shield, Truck, RotateCcw, ChevronRight, Share2,
  MapPin, Package, Scissors
} from 'lucide-react'

// ── Placeholder gambar kain sasirangan ────────────────────────────────────
const FABRIC_IMGS = [
  'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=600&q=80',
  'https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?w=600&q=80',
  'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=600&q=80',
  'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80',
]

// ── Skeleton ──────────────────────────────────────────────────────────────
const SkeletonDetail = () => (
  <div className="max-w-6xl mx-auto px-4 md:px-6 py-8">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
      <div>
        <div className="skeleton rounded-2xl" style={{aspectRatio:'1/1'}}/>
        <div className="flex gap-2 mt-3">
          {[1,2,3,4].map(i => <div key={i} className="skeleton w-16 h-16 rounded-xl"/>)}
        </div>
      </div>
      <div className="space-y-4 pt-2">
        <div className="skeleton h-4 w-1/3 rounded"/>
        <div className="skeleton h-8 w-full rounded"/>
        <div className="skeleton h-8 w-3/4 rounded"/>
        <div className="skeleton h-10 w-1/3 rounded"/>
        <div className="skeleton h-20 w-full rounded"/>
        <div className="skeleton h-12 w-full rounded-full"/>
        <div className="skeleton h-12 w-full rounded-full"/>
      </div>
    </div>
  </div>
)

// ── Tab button ─────────────────────────────────────────────────────────────
const TabBtn = ({ active, onClick, children }) => (
  <button onClick={onClick}
    className="pb-3 text-sm font-semibold transition-all relative"
    style={{
      fontFamily: 'var(--font-body)',
      color: active ? 'var(--c-brown-700)' : 'var(--c-brown-300)',
      borderBottom: active ? '2px solid var(--c-brown-700)' : '2px solid transparent',
    }}>
    {children}
  </button>
)

// ── Info chip ─────────────────────────────────────────────────────────────
const InfoChip = ({ label, value }) => (
  <div className="rounded-xl p-4" style={{background:'var(--c-sand-200)'}}>
    <p className="text-xs font-semibold tracking-widest uppercase mb-1"
      style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
      {label}
    </p>
    <p className="text-sm font-semibold" style={{color:'var(--c-brown-800)', fontFamily:'var(--font-body)'}}>
      {value}
    </p>
  </div>
)

// ══════════════════════════════════════════════════════════════════════════
export default function ProductDetailPage() {
  const { slug } = useParams()
  const navigate  = useNavigate()
  const { isAuthenticated, isBuyer } = useAuthStore()

  const [product,         setProduct]         = useState(null)
  const [loading,         setLoading]         = useState(true)
  const [selectedVariant, setSelectedVariant] = useState(null)
  const [quantity,        setQuantity]        = useState(1)
  const [activeImage,     setActiveImage]     = useState(0)
  const [addingCart,      setAddingCart]      = useState(false)
  const [cartSuccess,     setCartSuccess]     = useState(false)
  const [activeTab,       setActiveTab]       = useState('deskripsi')
  const [wishlisted,      setWishlisted]      = useState(false)

  useEffect(() => {
    api.get(`/products/${slug}`)
      .then(res => {
        const p = res.data.data
        setProduct(p)
        if (p.variants?.length > 0) setSelectedVariant(p.variants[0])
      })
      .catch(() => navigate('/products'))
      .finally(() => setLoading(false))
  }, [slug])

  const handleAddToCart = async () => {
    if (!isAuthenticated()) return navigate('/login')
    if (!isBuyer())          return alert('Hanya buyer yang bisa menambahkan ke keranjang.')
    if (!selectedVariant)    return alert('Pilih varian produk terlebih dahulu.')
    setAddingCart(true)
    try {
      await api.post('/buyer/cart', {
        product_id: product.id,
        variant_id: selectedVariant.id,
        quantity,
      })
      setCartSuccess(true)
      setTimeout(() => setCartSuccess(false), 3000)
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menambahkan ke keranjang.')
    } finally {
      setAddingCart(false)
    }
  }

  const handleBuyNow = async () => {
    if (!isAuthenticated()) return navigate('/login')
    if (!isBuyer())         return alert('Hanya buyer yang bisa memesan.')
    if (!selectedVariant)   return alert('Pilih varian produk terlebih dahulu.')
    setAddingCart(true)
    try {
      await api.post('/buyer/cart', {
        product_id: product.id,
        variant_id: selectedVariant.id,
        quantity,
      })
      navigate('/buyer/checkout', { state: { cartItemIds: [] } })
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal memproses.')
    } finally {
      setAddingCart(false)
    }
  }

  if (loading) return <SkeletonDetail/>
  if (!product) return null

  const price     = selectedVariant?.price || product.base_price
  const allImages = product.images?.length
    ? product.images.map(i => i.url || i.image_url)
    : FABRIC_IMGS.slice(0, 3)

  const PRODUCT_TYPE_MAP = {
    kain_mentah:'Kain Mentah', baju:'Baju', baju_couple:'Baju Couple',
    sarung:'Sarung', mukena:'Mukena', tas:'Tas', selendang:'Selendang',
    kerudung:'Kerudung', aksesoris:'Aksesoris', lainnya:'Lainnya',
  }
  const MOTIF_MAP = {
    kembang:'Kembang', geometris:'Geometris', banjar_classic:'Banjar Classic',
    naga_balimbur:'Naga Balimbur', hiris_pudak:'Hiris Pudak',
    tampuk_manggis:'Tampuk Manggis', daun_jeruju:'Daun Jeruju',
    awan_berarak:'Awan Berarak', iris_pudak:'Iris Pudak', custom:'Custom',
  }

  return (
    <div style={{background:'var(--c-sand-100)', minHeight:'100vh'}}>
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-6">

        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs mb-6"
          style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
          <Link to="/" className="hover:underline" style={{color:'var(--c-brown-400)'}}>Beranda</Link>
          <ChevronRight size={12}/>
          <Link to="/products" className="hover:underline" style={{color:'var(--c-brown-400)'}}>Katalog</Link>
          <ChevronRight size={12}/>
          <span className="truncate max-w-[200px]" style={{color:'var(--c-brown-700)'}}>{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-12">

          {/* ── Kolom Kiri: Galeri ──────────────────────────────── */}
          <div>
            {/* Foto utama */}
            <div className="relative rounded-2xl overflow-hidden mb-3 shadow-warm"
              style={{aspectRatio:'1/1', background:'var(--c-sand-200)'}}>
              <img src={allImages[activeImage]} alt={product.name}
                className="w-full h-full object-cover"/>
              {/* Badge atas kiri */}
              <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                <span className="badge badge-gold">✦ Handmade</span>
                {product.is_custom_order && (
                  <span className="badge badge-brown">✎ Custom Order</span>
                )}
                {product.sales_count > 50 && (
                  <span className="badge badge-green">★ Bestseller</span>
                )}
              </div>
              {/* Wishlist */}
              <button
                onClick={() => setWishlisted(w => !w)}
                className="absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-all"
                style={{
                  background: wishlisted ? 'var(--c-brown-700)' : 'rgba(255,255,255,0.92)',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
                  border: `1.5px solid ${wishlisted ? 'var(--c-brown-700)' : 'var(--c-brown-200)'}`,
                }}>
                <Heart size={15} fill={wishlisted ? 'white' : 'none'}
                  color={wishlisted ? 'white' : 'var(--c-brown-500)'}/>
              </button>
            </div>

            {/* Thumbnail strip */}
            {allImages.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {allImages.map((img, i) => (
                  <button key={i} onClick={() => setActiveImage(i)}
                    className="flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden transition-all"
                    style={{
                      border: `2px solid ${activeImage === i ? 'var(--c-brown-700)' : 'transparent'}`,
                      opacity: activeImage === i ? 1 : 0.65,
                    }}>
                    <img src={img} alt="" className="w-full h-full object-cover"/>
                  </button>
                ))}
              </div>
            )}

            {/* ★ Storytelling box ★ */}
            {product.product_story && (
              <div className="mt-4 rounded-2xl p-5"
                style={{background:'linear-gradient(135deg, #FBF0C4 0%, #F5E8A0 100%)',
                        border:'1px solid rgba(212,160,23,0.3)'}}>
                <div className="flex items-center gap-2 mb-2">
                  <span style={{fontSize:'18px'}}>📖</span>
                  <p className="text-xs font-bold tracking-widest uppercase"
                    style={{color:'#8A6500', fontFamily:'var(--font-body)'}}>
                    Cerita di Balik Kain Ini
                  </p>
                </div>
                <p className="text-sm leading-relaxed" style={{color:'#5C4800', fontFamily:'var(--font-body)'}}>
                  {product.product_story}
                </p>
              </div>
            )}
          </div>

          {/* ── Kolom Kanan: Info & CTA ──────────────────────────── */}
          <div className="flex flex-col gap-0">

            {/* Toko */}
            <Link to={`/shops/${product.shop?.slug}`}
              className="inline-flex items-center gap-2 mb-4 self-start group">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm"
                style={{background:'var(--c-brown-100)'}}>
                🏪
              </div>
              <div>
                <p className="text-sm font-semibold group-hover:underline"
                  style={{color:'var(--c-brown-600)', fontFamily:'var(--font-body)'}}>
                  {product.shop?.name}
                </p>
                {product.shop?.city && (
                  <p className="flex items-center gap-1 text-xs"
                    style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
                    <MapPin size={10}/> {product.shop.city}
                  </p>
                )}
              </div>
              {product.shop?.is_verified && (
                <span className="badge badge-green ml-1">✓ Terverifikasi</span>
              )}
            </Link>

            {/* Judul */}
            <h1 className="font-display text-2xl md:text-3xl font-semibold mb-3 leading-tight"
              style={{color:'var(--c-brown-900)'}}>
              {product.name}
            </h1>

            {/* Rating + terjual */}
            <div className="flex items-center gap-3 mb-4">
              {product.rating_avg > 0 && (
                <div className="flex items-center gap-1.5">
                  <div className="flex gap-0.5">
                    {[1,2,3,4,5].map(s => (
                      <Star key={s} size={13}
                        fill={s <= Math.round(product.rating_avg) ? '#D4A017' : 'none'}
                        stroke={s <= Math.round(product.rating_avg) ? '#D4A017' : '#C9AD93'}
                        strokeWidth={1.5}/>
                    ))}
                  </div>
                  <span className="text-sm font-semibold" style={{color:'var(--c-brown-600)', fontFamily:'var(--font-body)'}}>
                    {product.rating_avg}
                  </span>
                  <span className="text-xs" style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
                    ({product.rating_count} ulasan)
                  </span>
                </div>
              )}
              {product.sales_count > 0 && (
                <>
                  <span style={{color:'var(--c-brown-200)'}}>·</span>
                  <span className="text-xs" style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)'}}>
                    {product.sales_count.toLocaleString('id-ID')} terjual
                  </span>
                </>
              )}
            </div>

            {/* Harga */}
            <div className="flex items-baseline gap-3 mb-5 pb-5"
              style={{borderBottom:'1px solid var(--c-sand-200)'}}>
              <p className="font-display text-4xl font-semibold" style={{color:'var(--c-brown-700)'}}>
                {formatRupiah(price)}
              </p>
              {product.max_price > product.base_price && !selectedVariant && (
                <span className="text-sm" style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
                  s/d {formatRupiah(product.max_price)}
                </span>
              )}
            </div>

            {/* ★ Varian warna — redesigned ★ */}
            {product.variants?.length > 0 && (
              <div className="mb-5">
                <p className="text-xs font-bold tracking-widest uppercase mb-3"
                  style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)'}}>
                  Pilih Varian
                  {selectedVariant && (
                    <span className="ml-2 normal-case tracking-normal font-semibold text-sm"
                      style={{color:'var(--c-brown-700)'}}>
                      — {selectedVariant.color}{selectedVariant.size ? ` / ${selectedVariant.size}` : ''}
                    </span>
                  )}
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map(v => {
                    const isSelected = selectedVariant?.id === v.id
                    const isEmpty    = v.stock === 0
                    return (
                      <button key={v.id} onClick={() => !isEmpty && setSelectedVariant(v)}
                        disabled={isEmpty}
                        className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-all"
                        style={{
                          border: isSelected
                            ? '2px solid var(--c-brown-700)'
                            : '1.5px solid var(--c-brown-200)',
                          background: isSelected ? 'var(--c-brown-100)' : 'white',
                          color: isEmpty ? 'var(--c-brown-200)'
                            : isSelected ? 'var(--c-brown-800)' : 'var(--c-brown-600)',
                          cursor: isEmpty ? 'not-allowed' : 'pointer',
                          opacity: isEmpty ? 0.5 : 1,
                          fontFamily: 'var(--font-body)',
                          boxShadow: isSelected ? '0 0 0 1px var(--c-brown-700)' : 'none',
                        }}>
                        {v.color_hex && (
                          <span className="w-4 h-4 rounded-full flex-shrink-0"
                            style={{
                              background: v.color_hex,
                              border: '1.5px solid rgba(0,0,0,0.1)',
                            }}/>
                        )}
                        {v.color}{v.size ? ` / ${v.size}` : ''}
                        {isEmpty && <span className="text-xs">(Habis)</span>}
                      </button>
                    )
                  })}
                </div>
                {selectedVariant && (
                  <p className="text-xs mt-2" style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
                    Stok tersedia: <span className="font-semibold" style={{color:'var(--c-brown-500)'}}>{selectedVariant.stock} pcs</span>
                  </p>
                )}
              </div>
            )}

            {/* Quantity */}
            <div className="flex items-center gap-4 mb-6">
              <p className="text-xs font-bold tracking-widest uppercase"
                style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)'}}>
                Jumlah
              </p>
              <div className="flex items-center rounded-xl overflow-hidden"
                style={{border:'1.5px solid var(--c-brown-200)'}}>
                <button onClick={() => setQuantity(Math.max(1, quantity-1))}
                  className="w-9 h-9 flex items-center justify-center text-lg font-medium transition-colors hover:bg-[var(--c-sand-200)]"
                  style={{color:'var(--c-brown-600)'}}>−</button>
                <span className="w-10 text-center text-sm font-bold"
                  style={{color:'var(--c-brown-800)', fontFamily:'var(--font-body)'}}>
                  {quantity}
                </span>
                <button onClick={() => setQuantity(Math.min(selectedVariant?.stock||99, quantity+1))}
                  className="w-9 h-9 flex items-center justify-center text-lg font-medium transition-colors hover:bg-[var(--c-sand-200)]"
                  style={{color:'var(--c-brown-600)'}}>+</button>
              </div>
              <span className="text-xs" style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
                Min. {product.min_order || 1} pcs
              </span>
            </div>

            {/* Success alert */}
            {cartSuccess && (
              <div className="rounded-xl px-4 py-3 mb-4 flex items-center gap-2 text-sm"
                style={{background:'#ECFDF5', border:'1px solid #A7F3D0', color:'#065F46', fontFamily:'var(--font-body)'}}>
                ✓ Produk ditambahkan ke keranjang!
              </div>
            )}

            {/* ★ CTA Buttons ★ */}
            <div className="flex gap-3 mb-3">
              <button onClick={handleAddToCart}
                disabled={addingCart || !selectedVariant}
                className="btn-outline flex-1 flex items-center justify-center gap-2 disabled:opacity-40">
                <ShoppingBag size={16}/>
                {addingCart ? 'Menambahkan...' : 'Keranjang'}
              </button>
              <button onClick={handleBuyNow}
                disabled={addingCart || !selectedVariant}
                className="btn-gold flex-1 disabled:opacity-40">
                <Zap size={15}/>
                Beli Sekarang
              </button>
            </div>

            {/* WA Button */}
            {product.shop?.whatsapp && (
              <a href={`https://wa.me/${product.shop.whatsapp.replace(/\D/g,'')}?text=${encodeURIComponent(`Halo kak, saya tertarik dengan produk *${product.name}* di toko ${product.shop.name}. Apakah masih tersedia?`)}`}
                target="_blank" rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 py-3 rounded-full text-sm font-semibold transition-all mb-4"
                style={{
                  border:'1.5px solid #25D366', color:'#25D366',
                  background:'transparent', fontFamily:'var(--font-body)',
                }}
                onMouseEnter={e=>{e.currentTarget.style.background='#ECFDF5'}}
                onMouseLeave={e=>{e.currentTarget.style.background='transparent'}}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="#25D366">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                Chat via WhatsApp Seller
              </a>
            )}

            {/* Trust signals */}
            <div className="grid grid-cols-3 gap-2 pt-4"
              style={{borderTop:'1px solid var(--c-sand-200)'}}>
              {[
                { icon: Shield, label:'Pembayaran Aman' },
                { icon: Truck,  label:'Kirim ke Seluruh Indonesia' },
                { icon: RotateCcw, label:'Produk Asli & Terverifikasi' },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex flex-col items-center gap-1.5 text-center p-2">
                  <Icon size={16} style={{color:'var(--c-brown-400)'}}/>
                  <span className="text-xs leading-tight"
                    style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)'}}>
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Tabs section ──────────────────────────────────────── */}
        <div className="rounded-2xl overflow-hidden" style={{background:'white', boxShadow:'var(--shadow-warm)'}}>
          {/* Tab nav */}
          <div className="flex gap-6 px-6 pt-4"
            style={{borderBottom:'1px solid var(--c-sand-200)'}}>
            {[
              { key:'deskripsi', label:'Deskripsi' },
              { key:'cerita',    label:'📖 Cerita Pengrajin' },
              { key:'ulasan',    label:`⭐ Ulasan (${product.rating_count || 0})` },
            ].map(t => (
              <TabBtn key={t.key} active={activeTab === t.key} onClick={() => setActiveTab(t.key)}>
                {t.label}
              </TabBtn>
            ))}
          </div>

          {/* Tab content */}
          <div className="p-6">

            {activeTab === 'deskripsi' && (
              <div>
                <p className="text-sm leading-relaxed mb-6"
                  style={{color:'var(--c-brown-600)', fontFamily:'var(--font-body)'}}>
                  {product.description || 'Tidak ada deskripsi untuk produk ini.'}
                </p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <InfoChip label="Berat" value={`${product.weight} gram`}/>
                  <InfoChip label="Min. Order" value={`${product.min_order || 1} pcs`}/>
                  <InfoChip label="Motif" value={product.motif || MOTIF_MAP[product.motif_category] || '-'}/>
                  <InfoChip label="Jenis" value={PRODUCT_TYPE_MAP[product.product_type] || product.product_type || '-'}/>
                </div>
                {/* Custom order callout */}
                {product.is_custom_order && (
                  <div className="mt-5 rounded-2xl p-5 flex items-start gap-4"
                    style={{background:'var(--c-brown-100)', border:'1px solid var(--c-brown-200)'}}>
                    <Scissors size={20} style={{color:'var(--c-brown-500)', flexShrink:0, marginTop:2}}/>
                    <div>
                      <p className="font-semibold text-sm mb-1"
                        style={{color:'var(--c-brown-800)', fontFamily:'var(--font-body)'}}>
                        Tersedia Custom Order
                      </p>
                      <p className="text-xs leading-relaxed" style={{color:'var(--c-brown-500)', fontFamily:'var(--font-body)'}}>
                        Penjual ini menerima pesanan dengan desain, warna, atau ukuran khusus sesuai keinginanmu.
                        Hubungi via WhatsApp atau chat untuk diskusi lebih lanjut.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'cerita' && (
              <div className="max-w-2xl">
                {product.product_story ? (
                  <div>
                    <div className="flex items-center gap-3 mb-5">
                      <div className="w-12 h-12 rounded-full flex items-center justify-center text-xl"
                        style={{background:'var(--c-sand-200)'}}>
                        🧵
                      </div>
                      <div>
                        <p className="font-semibold text-sm" style={{color:'var(--c-brown-800)', fontFamily:'var(--font-body)'}}>
                          {product.shop?.name}
                        </p>
                        <p className="text-xs" style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
                          Pengrajin Sasirangan Banjar
                        </p>
                      </div>
                    </div>
                    <div className="rounded-2xl p-6 leading-relaxed text-sm"
                      style={{
                        background:'linear-gradient(135deg, #FBF0C4 0%, #F5F0D8 100%)',
                        borderLeft:'4px solid var(--c-gold-400)',
                        color:'#4A3800', fontFamily:'var(--font-body)',
                        fontStyle:'italic', lineHeight: 1.8,
                      }}>
                      "{product.product_story}"
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <span style={{fontSize:'40px'}}>📖</span>
                    <p className="mt-3 text-sm" style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)'}}>
                      Pengrajin belum menambahkan cerita untuk produk ini.
                    </p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'ulasan' && (
              <div>
                {!product.reviews?.length ? (
                  <div className="text-center py-12">
                    <span style={{fontSize:'40px'}}>⭐</span>
                    <p className="mt-3 font-display text-lg" style={{color:'var(--c-brown-600)'}}>
                      Belum Ada Ulasan
                    </p>
                    <p className="text-sm mt-1" style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
                      Jadilah yang pertama memberikan ulasan untuk produk ini
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {product.reviews.map(r => (
                      <div key={r.id} className="rounded-xl p-5"
                        style={{background:'var(--c-sand-100)', border:'1px solid var(--c-sand-200)'}}>
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
                              style={{background:'var(--c-brown-100)', color:'var(--c-brown-600)'}}>
                              {r.is_anonymous ? '?' : 'P'}
                            </div>
                            <span className="text-sm font-semibold"
                              style={{color:'var(--c-brown-700)', fontFamily:'var(--font-body)'}}>
                              {r.is_anonymous ? 'Anonim' : 'Pembeli Terverifikasi'}
                            </span>
                          </div>
                          <div className="flex gap-0.5">
                            {[1,2,3,4,5].map(s => (
                              <Star key={s} size={13}
                                fill={s <= r.product_rating ? '#D4A017' : 'none'}
                                stroke={s <= r.product_rating ? '#D4A017' : '#C9AD93'}
                                strokeWidth={1.5}/>
                            ))}
                          </div>
                        </div>
                        <p className="text-sm leading-relaxed" style={{color:'var(--c-brown-600)', fontFamily:'var(--font-body)'}}>
                          {r.comment || 'Tidak ada komentar.'}
                        </p>
                        {r.seller_reply && (
                          <div className="mt-3 ml-4 pl-4 rounded-lg p-3 text-xs"
                            style={{borderLeft:'2px solid var(--c-brown-200)', background:'var(--c-sand-200)', color:'var(--c-brown-500)', fontFamily:'var(--font-body)'}}>
                            <span className="font-semibold block mb-1">Balasan Penjual:</span>
                            {r.seller_reply}
                          </div>
                        )}
                        <p className="text-xs mt-2" style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
                          {r.created_at}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}