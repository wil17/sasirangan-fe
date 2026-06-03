import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import api from '../../services/api'
import useAuthStore from '../../store/authStore'
import { formatRupiah, formatDate } from '../../utils/helpers'
import {
  Star, MapPin, Phone, AtSign, Package,
  MessageCircle, Store, BookOpen, CheckCircle,
  ArrowLeft, ExternalLink
} from 'lucide-react'

const FABRIC_IMGS = [
  'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=600&q=80',
  'https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?w=600&q=80',
  'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=600&q=80',
]

const ProductCard = ({ product, index }) => {
  const img = product.images?.find(i => i.is_primary)?.url
    || product.images?.[0]?.url || FABRIC_IMGS[index % FABRIC_IMGS.length]
  return (
    <Link to={`/products/${product.slug}`} className="card-product group">
      <div className="relative overflow-hidden" style={{aspectRatio:'1', background:'var(--c-sand-200)'}}>
        <img src={img} alt={product.name} className="card-product__img"/>
        <div className="absolute top-2 left-2">
          <span className="badge badge-gold">Handmade</span>
        </div>
      </div>
      <div className="p-3.5">
        <h3 className="text-sm font-medium line-clamp-2 mb-1"
          style={{color:'var(--c-brown-800)', fontFamily:'var(--font-body)'}}>
          {product.name}
        </h3>
        <p className="font-semibold text-sm" style={{color:'var(--c-brown-700)', fontFamily:'var(--font-body)'}}>
          {formatRupiah(product.base_price)}
        </p>
      </div>
    </Link>
  )
}

export default function ShopDetailPage() {
  const { slug } = useParams()
  const navigate  = useNavigate()
  const { user }  = useAuthStore()

  const [shop,     setShop]     = useState(null)
  const [products, setProducts] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [tab,      setTab]      = useState('products') // products | story
  const [chatMsg,  setChatMsg]  = useState('')
  const [sending,  setSending]  = useState(false)

  useEffect(() => {
    setLoading(true)
    api.get(`/shops/${slug}`)
      .then(r => {
        const d = r.data?.data
        if (d?.shop) {
          setShop(d.shop)
          setProducts(d.products || [])
        } else if (d?.id) {
          setShop(d)
          setProducts(d.products || [])
        } else {
          navigate('/shops')
        }
      })
      .catch(() => navigate('/shops'))
      .finally(() => setLoading(false))
  }, [slug])

  const handleWA = () => {
    const phone = (shop?.whatsapp || '6281234567890').replace(/\D/g, '')
    const msg   = encodeURIComponent(`Halo, saya tertarik dengan produk di toko ${shop?.name}. Boleh saya tanya lebih lanjut?`)
    window.open(`https://wa.me/${phone}?text=${msg}`, '_blank')
  }

  const sendChat = async () => {
    if (!user) { navigate('/login'); return }
    if (!chatMsg.trim()) return
    setSending(true)
    try {
      await api.post('/buyer/conversations', {
        shop_id: shop.id,
        message: chatMsg.trim(),
      })
      setChatMsg('')
      navigate('/buyer/chat')
    } catch { setSending(false) }
  }

  if (loading) return (
    <div style={{background:'var(--c-sand-100)', minHeight:'100vh'}}>
      <div className="max-w-5xl mx-auto px-6 py-10 space-y-6">
        <div className="skeleton rounded-3xl h-48"/>
        <div className="skeleton h-6 w-1/3"/>
        <div className="grid grid-cols-3 gap-4">
          {Array(6).fill(0).map((_,i) => (
            <div key={i} className="skeleton rounded-2xl" style={{aspectRatio:'1'}}/>
          ))}
        </div>
      </div>
    </div>
  )

  if (!shop) return null

  const stars = Math.round(shop.rating_avg || 0)

  return (
    <div style={{background:'var(--c-sand-100)', minHeight:'100vh'}}>

      {/* ── Shop banner ──────────────────────────────────────────── */}
      <div className="relative overflow-hidden" style={{height:'280px', background:'var(--c-brown-800)'}}>
        {/* Banner image */}
        {shop.banner ? (
          <img src={shop.banner} alt="" className="w-full h-full object-cover opacity-50"/>
        ) : (
          <div className="w-full h-full">
            <img src={FABRIC_IMGS[0]} alt="" className="w-full h-full object-cover opacity-30"/>
            <div className="absolute inset-0 batik-bg opacity-30"/>
          </div>
        )}
        <div className="absolute inset-0"
          style={{background:'linear-gradient(0deg, rgba(42,27,18,0.85) 0%, rgba(42,27,18,0.4) 60%, transparent 100%)'}}/>

        {/* Back */}
        <Link to="/shops"
          className="absolute top-5 left-5 flex items-center gap-1.5 text-sm font-medium text-white/80 hover:text-white transition"
          style={{fontFamily:'var(--font-body)'}}>
          <ArrowLeft size={16}/> Semua Pengrajin
        </Link>
      </div>

      <div className="max-w-5xl mx-auto px-6">
        {/* ── Shop identity card ──────────────────────────────────── */}
        <div className="card px-6 py-5 -mt-16 relative z-10 mb-6">
          <div className="flex flex-col md:flex-row gap-5 items-start md:items-center">
            {/* Logo */}
            <div className="w-20 h-20 rounded-2xl overflow-hidden flex-shrink-0 shadow-warm-lg border-4 border-white"
              style={{background:'var(--c-sand-200)'}}>
              {shop.logo
                ? <img src={shop.logo} alt="" className="w-full h-full object-cover"/>
                : <div className="w-full h-full flex items-center justify-center">
                    <Store size={28} style={{color:'var(--c-brown-300)'}}/>
                  </div>
              }
            </div>

            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h1 className="font-display text-2xl font-semibold" style={{color:'var(--c-brown-800)'}}>
                  {shop.name}
                </h1>
                {shop.is_verified && (
                  <span className="badge badge-green flex items-center gap-1">
                    <CheckCircle size={11}/> Terverifikasi
                  </span>
                )}
                {!shop.is_open && (
                  <span className="badge badge-red">Tutup</span>
                )}
              </div>
              {shop.tagline && (
                <p className="text-sm italic mb-2" style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)'}}>
                  "{shop.tagline}"
                </p>
              )}
              <div className="flex flex-wrap items-center gap-4 text-sm" style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)'}}>
                <span className="flex items-center gap-1">
                  {[1,2,3,4,5].map(s => (
                    <Star key={s} size={13}
                      fill={s <= stars ? '#D4A017' : 'none'}
                      stroke={s <= stars ? '#D4A017' : '#C9AD93'}
                      strokeWidth={1.5}/>
                  ))}
                  <span className="ml-1">{(shop.rating_avg||0).toFixed(1)}</span>
                </span>
                <span className="flex items-center gap-1"><Package size={13}/> {shop.total_products || 0} Produk</span>
                <span className="flex items-center gap-1"><MapPin size={13}/> {shop.city || 'Banjarmasin'}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2 flex-shrink-0">
              {shop.whatsapp && (
                <button onClick={handleWA}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-full font-medium text-sm transition-all hover:scale-105"
                  style={{
                    background:'#25D366', color:'white',
                    fontFamily:'var(--font-body)',
                    boxShadow:'0 4px 14px rgba(37,211,102,0.35)',
                  }}>
                  <Phone size={15}/> WhatsApp
                </button>
              )}
              <button onClick={() => setTab('story')}
                className="flex items-center gap-2 px-4 py-2.5 rounded-full font-medium text-sm btn-outline">
                <BookOpen size={15}/> Cerita Pengrajin
              </button>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 pb-12">
          {/* ── Left: Products / Story ─────────────────────────── */}
          <div className="md:col-span-2">
            {/* Tab */}
            <div className="flex gap-1 mb-5 p-1 rounded-2xl w-fit"
              style={{background:'var(--c-sand-200)'}}>
              {[
                { key:'products', label:'Produk', icon: Package },
                { key:'story',    label:'Cerita Pengrajin', icon: BookOpen },
              ].map(t => (
                <button key={t.key} onClick={() => setTab(t.key)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all"
                  style={{
                    background: tab === t.key ? 'white' : 'transparent',
                    color: tab === t.key ? 'var(--c-brown-800)' : 'var(--c-brown-400)',
                    fontFamily: 'var(--font-body)',
                    fontWeight: tab === t.key ? 600 : 400,
                    boxShadow: tab === t.key ? 'var(--shadow-warm)' : 'none',
                  }}>
                  <t.icon size={15}/> {t.label}
                </button>
              ))}
            </div>

            {tab === 'products' && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {products.map((p, i) => <ProductCard key={p.id} product={p} index={i}/>)}
                {products.length === 0 && (
                  <div className="col-span-3 text-center py-12">
                    <p className="text-sm" style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
                      Belum ada produk
                    </p>
                  </div>
                )}
              </div>
            )}

            {tab === 'story' && (
              <div className="card p-6">
                <div className="flex items-center gap-2 mb-4">
                  <BookOpen size={20} style={{color:'var(--c-gold-400)'}}/>
                  <h3 className="font-display text-lg font-semibold" style={{color:'var(--c-brown-800)'}}>
                    Cerita di Balik Toko Ini
                  </h3>
                </div>
                {shop.story ? (
                  <div className="leading-relaxed whitespace-pre-line text-sm"
                    style={{color:'var(--c-brown-600)', fontFamily:'var(--font-body)'}}>
                    {shop.story}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="text-4xl mb-3">📖</div>
                    <p className="text-sm" style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
                      Pengrajin belum menambahkan cerita
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ── Right: Sidebar info + chat ──────────────────────── */}
          <div className="space-y-4">
            {/* Shop info */}
            <div className="card p-5">
              <h3 className="font-display font-semibold mb-4" style={{color:'var(--c-brown-800)'}}>
                Info Toko
              </h3>
              <div className="space-y-3 text-sm" style={{fontFamily:'var(--font-body)'}}>
                <div className="flex items-start gap-2.5">
                  <MapPin size={15} className="flex-shrink-0 mt-0.5" style={{color:'var(--c-brown-400)'}}/>
                  <span style={{color:'var(--c-brown-600)'}}>
                    {[shop.address, shop.city, shop.province].filter(Boolean).join(', ') || 'Banjarmasin, Kalimantan Selatan'}
                  </span>
                </div>
                {shop.whatsapp && (
                  <div className="flex items-center gap-2.5">
                    <Phone size={15} style={{color:'var(--c-brown-400)'}}/>
                    <span style={{color:'var(--c-brown-600)'}}>{shop.whatsapp}</span>
                  </div>
                )}
                {shop.instagram && (
                  <div className="flex items-center gap-2.5">
                    <AtSign size={15} style={{color:'var(--c-brown-400)'}}/>
                    <a href={`https://instagram.com/${shop.instagram}`} target="_blank"
                      className="flex items-center gap-1 hover:underline"
                      style={{color:'var(--c-brown-600)'}}>
                      @{shop.instagram} <ExternalLink size={11}/>
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Quick chat */}
            <div className="card p-5">
              <h3 className="font-display font-semibold mb-3 flex items-center gap-2" style={{color:'var(--c-brown-800)'}}>
                <MessageCircle size={16} style={{color:'var(--c-brown-400)'}}/> Tanya Pengrajin
              </h3>
              {user ? (
                <div className="space-y-2">
                  <textarea
                    value={chatMsg}
                    onChange={e => setChatMsg(e.target.value)}
                    rows={3}
                    placeholder="Tanyakan tentang produk, motif custom, atau harga..."
                    className="input text-sm resize-none"
                    style={{background:'var(--c-sand-100)'}}
                  />
                  <button onClick={sendChat} disabled={sending || !chatMsg.trim()}
                    className="btn-primary w-full text-sm disabled:opacity-50">
                    {sending ? 'Mengirim...' : 'Kirim Pesan'}
                  </button>
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-sm mb-3" style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)'}}>
                    Login untuk mulai chat
                  </p>
                  <Link to="/login" className="btn-primary text-sm">Masuk</Link>
                </div>
              )}
            </div>

            {/* Seller stats */}
            <div className="card p-5">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label:'Total Produk',   value: shop.total_products || 0 },
                  { label:'Total Penjualan',value: shop.total_sales    || 0 },
                  { label:'Rating',         value: (shop.rating_avg||0).toFixed(1) + ' ★' },
                  { label:'Bergabung',      value: formatDate(shop.created_at, {month:'short', year:'numeric'}) },
                ].map(s => (
                  <div key={s.label} className="text-center p-3 rounded-xl"
                    style={{background:'var(--c-sand-100)'}}>
                    <p className="font-display text-lg font-semibold" style={{color:'var(--c-brown-700)'}}>{s.value}</p>
                    <p className="text-xs" style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)'}}>{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}