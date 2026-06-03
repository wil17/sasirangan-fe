import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../../services/api'
import { formatRupiah, MOTIF_LABELS, PRODUCT_TYPE_LABELS } from '../../utils/helpers'
import {
  ArrowRight, Star, ShieldCheck, Leaf, Award, MapPin,
  Search, TrendingUp, Package, Sparkles
} from 'lucide-react'

// ── Unsplash sasirangan-themed images (real fabric photos) ────────────────
const HERO_IMGS = [
  'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=800&q=80',
  'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=800&q=80',
  'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=800&q=80',
]

const PRODUCT_IMGS = [
  'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=400&q=75',
  'https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?w=400&q=75',
  'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=400&q=75',
  'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=75',
  'https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?w=400&q=75',
  'https://images.unsplash.com/photo-1571945192237-4734538952d8?w=400&q=75',
  'https://images.unsplash.com/photo-1520975954732-35dd22299614?w=400&q=75',
  'https://images.unsplash.com/photo-1582418702059-97ebafb35d09?w=400&q=75',
]

// ── Motif category config ─────────────────────────────────────────────────
const MOTIF_CONFIG = [
  { key:'kembang',        emoji:'🌸', color:'#F9E4D4', text:'#7A4E33' },
  { key:'geometris',      emoji:'◆',  color:'#EDE4D4', text:'#5C4033' },
  { key:'banjar_classic', emoji:'🏛',  color:'#FBF0C4', text:'#7A5800' },
  { key:'naga_balimbur',  emoji:'🐉',  color:'#E8F4F0', text:'#1A5C4A' },
  { key:'hiris_pudak',    emoji:'🌿',  color:'#EEF0E8', text:'#3A5020' },
  { key:'awan_berarak',   emoji:'☁️',  color:'#E8EFF9', text:'#2A4070' },
]

// ── Product card ─────────────────────────────────────────────────────────
const ProductCard = ({ product, index }) => {
  const img = product.images?.find(i => i.is_primary)?.url
    || product.images?.[0]?.url
    || PRODUCT_IMGS[index % PRODUCT_IMGS.length]

  return (
    <Link to={`/products/${product.slug}`}
      className="card-product group anim-fade-up"
      style={{animationDelay:`${index * 0.07}s`, opacity: 0}}>
      {/* Image */}
      <div className="relative overflow-hidden" style={{aspectRatio:'4/3', background:'var(--c-sand-200)'}}>
        <img src={img} alt={product.name} className="card-product__img"
          onError={e => { e.target.src = PRODUCT_IMGS[index % PRODUCT_IMGS.length] }}/>
        {/* Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1">
          <span className="badge badge-gold">Handmade</span>
          {product.is_custom_order && <span className="badge badge-brown">Custom</span>}
        </div>
        {/* Quick view overlay */}
        <div className="absolute inset-0 bg-brown-900/0 group-hover:bg-brown-900/20 transition-all duration-300 flex items-center justify-center">
          <span className="opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0
            bg-white text-brown-800 text-xs font-semibold px-4 py-2 rounded-full shadow-warm"
            style={{fontFamily:'var(--font-body)', color:'var(--c-brown-800)'}}>
            Lihat Detail
          </span>
        </div>
      </div>
      {/* Info */}
      <div className="p-3.5">
        <p className="text-xs mb-0.5 truncate" style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
          {product.shop?.name}
        </p>
        <h3 className="text-sm font-medium line-clamp-2 mb-2 leading-snug"
          style={{color:'var(--c-brown-800)', fontFamily:'var(--font-body)', fontWeight:500}}>
          {product.name}
        </h3>
        {/* Rating */}
        <div className="flex items-center gap-1 mb-2.5">
          <div className="flex gap-0.5">
            {[1,2,3,4,5].map(s => (
              <Star key={s} size={11}
                fill={s <= Math.round(product.rating_avg||0) ? '#D4A017' : 'none'}
                stroke={s <= Math.round(product.rating_avg||0) ? '#D4A017' : '#C9AD93'}
                strokeWidth={1.5}/>
            ))}
          </div>
          <span className="text-xs" style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)'}}>
            ({product.rating_count || 0})
          </span>
        </div>
        {/* Price */}
        <p className="font-semibold text-base" style={{color:'var(--c-brown-700)', fontFamily:'var(--font-body)'}}>
          {formatRupiah(product.base_price)}
        </p>
      </div>
    </Link>
  )
}

const ProductSkeleton = () => (
  <div className="card-product">
    <div className="skeleton" style={{aspectRatio:'4/3'}}/>
    <div className="p-3.5 space-y-2">
      <div className="skeleton h-3 w-1/2"/>
      <div className="skeleton h-4 w-full"/>
      <div className="skeleton h-4 w-3/4"/>
      <div className="skeleton h-5 w-1/3 mt-1"/>
    </div>
  </div>
)

// ══════════════════════════════════════════════════════════════════════════
export default function HomePage() {
  const navigate = useNavigate()
  const [products,    setProducts]    = useState([])
  const [collections, setCollections] = useState([])
  const [loading,     setLoading]     = useState(true)
  const [heroIdx,     setHeroIdx]     = useState(0)
  const [searchQ,     setSearchQ]     = useState('')

  useEffect(() => {
    Promise.all([
      api.get('/products', { params: { per_page: 8, sort: 'latest' } }),
      api.get('/collections'),
    ]).then(([p, c]) => {
      setProducts(p.data.data || [])
      setCollections(c.data.data || [])
    }).finally(() => setLoading(false))
  }, [])

  // Hero image cycle
  useEffect(() => {
    const t = setInterval(() => setHeroIdx(i => (i+1) % HERO_IMGS.length), 5000)
    return () => clearInterval(t)
  }, [])

  return (
    <div style={{background:'var(--c-sand-100)'}}>

      {/* ════════════════════════════════════════════════════════
          HERO SECTION
      ════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden" style={{minHeight:'88vh', display:'flex', alignItems:'center'}}>
        {/* Background */}
        <div className="absolute inset-0">
          {HERO_IMGS.map((src, i) => (
            <div key={i} className="absolute inset-0 transition-opacity duration-1000"
              style={{opacity: i === heroIdx ? 1 : 0}}>
              <img src={src} alt="" className="w-full h-full object-cover"/>
            </div>
          ))}
          {/* Gradient overlay */}
          <div className="absolute inset-0"
            style={{background:'linear-gradient(105deg, rgba(42,27,18,0.92) 0%, rgba(63,42,30,0.85) 40%, rgba(92,64,51,0.6) 70%, rgba(42,27,18,0.4) 100%)'}}/>
          {/* Batik subtle pattern overlay */}
          <div className="absolute inset-0 batik-bg opacity-30"/>
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-6 py-24 grid md:grid-cols-2 gap-12 items-center">
          <div>
            {/* Label */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-6 anim-fade-up"
              style={{background:'rgba(212,160,23,0.18)', border:'1px solid rgba(212,160,23,0.35)'}}>
              <Sparkles size={13} style={{color:'var(--c-gold-300)'}}/>
              <span className="text-xs font-semibold tracking-widest uppercase"
                style={{color:'var(--c-gold-300)', fontFamily:'var(--font-body)'}}>
                Marketplace Resmi UMKM Banjar
              </span>
            </div>

            {/* Headline */}
            <h1 className="font-display anim-fade-up anim-delay-1"
              style={{fontSize:'clamp(2.4rem, 5vw, 3.5rem)', fontWeight:600, color:'white', lineHeight:1.1}}>
              Warisan Motif<br/>
              <span style={{color:'var(--c-gold-300)', fontStyle:'italic'}}>Sasirangan</span><br/>
              untuk Dunia
            </h1>

            <p className="mt-5 text-base leading-relaxed anim-fade-up anim-delay-2"
              style={{color:'rgba(255,255,255,0.72)', maxWidth:'440px', fontFamily:'var(--font-body)'}}>
              Temukan kain Sasirangan autentik langsung dari tangan pengrajin UMKM Banjarmasin.
              Setiap helai menyimpan cerita, setiap motif mewariskan budaya.
            </p>

            {/* Search bar */}
            <div className="mt-8 flex gap-2 max-w-md anim-fade-up anim-delay-3">
              <div className="relative flex-1">
                <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{color:'var(--c-brown-300)'}}/>
                <input
                  value={searchQ}
                  onChange={e => setSearchQ(e.target.value)}
                  onKeyDown={e => e.key==='Enter' && navigate(`/search?q=${searchQ}`)}
                  placeholder="Cari motif kembang, sarung, mukena..."
                  className="w-full pl-11 pr-4 py-3.5 rounded-full text-sm outline-none"
                  style={{
                    background:'rgba(255,255,255,0.95)',
                    color:'var(--c-brown-800)',
                    fontFamily:'var(--font-body)',
                    border:'none',
                    boxShadow:'0 4px 20px rgba(0,0,0,0.15)',
                  }}
                />
              </div>
              <button onClick={() => navigate(`/search?q=${searchQ}`)} className="btn-gold px-5">
                Cari
              </button>
            </div>

            {/* CTAs */}
            <div className="mt-6 flex flex-wrap gap-3 anim-fade-up anim-delay-4">
              <Link to="/products" className="btn-primary flex items-center gap-2">
                Jelajahi Koleksi <ArrowRight size={16}/>
              </Link>
              <Link to="/shops" className="btn-outline flex items-center gap-2"
                style={{borderColor:'rgba(255,255,255,0.4)', color:'white'}}>
                <MapPin size={16}/> Temukan Pengrajin
              </Link>
            </div>

            {/* Trust badges */}
            <div className="mt-10 flex flex-wrap gap-5 anim-fade-up anim-delay-5">
              {[
                { icon: ShieldCheck, label:'Produk Terverifikasi' },
                { icon: Leaf,        label:'Pewarna Alam' },
                { icon: Award,       label:'Handmade UMKM' },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-2">
                  <Icon size={16} style={{color:'var(--c-gold-300)'}}/>
                  <span className="text-xs font-medium" style={{color:'rgba(255,255,255,0.7)', fontFamily:'var(--font-body)'}}>
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Hero right — floating product cards */}
          <div className="hidden md:grid grid-cols-2 gap-3 anim-fade-up anim-delay-2">
            {PRODUCT_IMGS.slice(0,4).map((img, i) => (
              <div key={i}
                className="rounded-2xl overflow-hidden shadow-warm-xl"
                style={{
                  aspectRatio: i === 0 ? '1' : i === 1 ? '3/4' : '1',
                  transform: i % 2 === 0 ? 'rotate(-1.5deg)' : 'rotate(1.5deg)',
                  border: '2px solid rgba(255,255,255,0.12)',
                }}>
                <img src={img} alt="" className="w-full h-full object-cover"/>
              </div>
            ))}
          </div>
        </div>

        {/* Hero indicator dots */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          {HERO_IMGS.map((_, i) => (
            <button key={i} onClick={() => setHeroIdx(i)}
              className="transition-all duration-300 rounded-full"
              style={{
                width: i === heroIdx ? '24px' : '6px',
                height: '6px',
                background: i === heroIdx ? 'var(--c-gold-400)' : 'rgba(255,255,255,0.35)',
              }}/>
          ))}
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════
          STATS STRIP
      ════════════════════════════════════════════════════════ */}
      <section style={{background:'var(--c-brown-800)'}}>
        <div className="divider-gold"/>
        <div className="max-w-7xl mx-auto px-6 py-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { num:'500+',  label:'Pengrajin UMKM' },
            { num:'2,000+',label:'Produk Sasirangan' },
            { num:'15+',   label:'Motif Tradisional' },
            { num:'10K+',  label:'Pembeli Puas' },
          ].map(s => (
            <div key={s.num} className="text-center py-2">
              <p className="font-display text-2xl font-semibold" style={{color:'var(--c-gold-400)'}}>{s.num}</p>
              <p className="text-xs mt-0.5" style={{color:'rgba(255,255,255,0.55)', fontFamily:'var(--font-body)'}}>{s.label}</p>
            </div>
          ))}
        </div>
        <div className="divider-gold"/>
      </section>

      {/* ════════════════════════════════════════════════════════
          MOTIF CATEGORIES
      ════════════════════════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-10">
          <p className="section-label mb-2">Koleksi Motif</p>
          <h2 className="section-title">Jelajahi Kekayaan Motif Sasirangan</h2>
        </div>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
          {MOTIF_CONFIG.map(({ key, emoji, color, text }, i) => (
            <Link key={key} to={`/products?motif_category=${key}`}
              className="group flex flex-col items-center gap-2 p-4 rounded-2xl transition-all duration-200 hover:scale-105 hover:shadow-warm"
              style={{background: color, border:`1px solid ${color}`}}>
              <span className="text-2xl" style={{filter:'drop-shadow(0 2px 4px rgba(0,0,0,0.1))'}}>
                {emoji}
              </span>
              <span className="text-xs font-semibold text-center leading-tight"
                style={{color: text, fontFamily:'var(--font-body)'}}>
                {MOTIF_LABELS[key]}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════
          FEATURED PRODUCTS
      ════════════════════════════════════════════════════════ */}
      <section className="py-16" style={{background:'white'}}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="section-label mb-2">Pilihan Terbaik</p>
              <h2 className="section-title">Produk Unggulan</h2>
            </div>
            <Link to="/products" className="btn-outline text-sm flex items-center gap-2 hidden md:flex">
              Lihat Semua <ArrowRight size={15}/>
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {loading
              ? Array(8).fill(0).map((_,i) => <ProductSkeleton key={i}/>)
              : products.map((p,i) => <ProductCard key={p.id} product={p} index={i}/>)
            }
          </div>
          <div className="mt-8 text-center md:hidden">
            <Link to="/products" className="btn-primary inline-flex items-center gap-2">
              Lihat Semua <ArrowRight size={15}/>
            </Link>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════
          COLLECTIONS
      ════════════════════════════════════════════════════════ */}
      {collections.length > 0 && (
        <section className="max-w-7xl mx-auto px-6 py-16">
          <div className="text-center mb-10">
            <p className="section-label mb-2">Tema Pilihan</p>
            <h2 className="section-title">Koleksi Spesial</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {collections.slice(0,6).map((col, i) => (
              <Link key={col.id} to={`/products?collection=${col.slug}`}
                className="group relative rounded-2xl overflow-hidden"
                style={{aspectRatio: i === 0 ? '16/7' : '4/3', gridColumn: i === 0 ? 'span 2 / span 2' : undefined}}>
                <img
                  src={col.banner_image || PRODUCT_IMGS[i % PRODUCT_IMGS.length]}
                  alt={col.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 flex items-end p-5"
                  style={{background:'linear-gradient(0deg, rgba(42,27,18,0.75) 0%, transparent 60%)'}}>
                  <div>
                    <h3 className="font-display text-white text-lg font-semibold leading-tight">{col.name}</h3>
                    {col.description && (
                      <p className="text-xs mt-1 line-clamp-1" style={{color:'rgba(255,255,255,0.65)', fontFamily:'var(--font-body)'}}>
                        {col.description}
                      </p>
                    )}
                    <span className="inline-flex items-center gap-1 mt-2 text-xs font-medium"
                      style={{color:'var(--c-gold-300)', fontFamily:'var(--font-body)'}}>
                      Lihat Koleksi <ArrowRight size={12}/>
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ════════════════════════════════════════════════════════
          CTA SELLER
      ════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden" style={{background:'var(--c-brown-800)'}}>
        <div className="absolute inset-0 batik-bg opacity-20"/>
        <div className="divider-gold"/>
        <div className="relative z-10 max-w-4xl mx-auto px-6 py-16 text-center">
          <Package size={32} className="mx-auto mb-4" style={{color:'var(--c-gold-400)'}}/>
          <h2 className="font-display text-3xl md:text-4xl font-semibold text-white mb-4">
            Anda Pengrajin Sasirangan?
          </h2>
          <p className="text-base mb-8" style={{color:'rgba(255,255,255,0.65)', fontFamily:'var(--font-body)', maxWidth:'480px', margin:'0 auto 2rem'}}>
            Bergabunglah dengan ratusan pengrajin UMKM Banjar. Jual produk Anda ke seluruh Indonesia secara gratis.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link to="/register?role=seller" className="btn-gold flex items-center gap-2">
              Mulai Jual Sekarang <ArrowRight size={16}/>
            </Link>
            <Link to="/shops" className="btn-outline flex items-center gap-2"
              style={{borderColor:'rgba(255,255,255,0.35)', color:'white'}}>
              Lihat Pengrajin Aktif
            </Link>
          </div>
        </div>
        <div className="divider-gold"/>
      </section>

    </div>
  )
}