import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../../services/api'
import { formatRupiah, MOTIF_LABELS, PRODUCT_TYPE_LABELS } from '../../utils/helpers'
import {
  ArrowRight, Star, ShieldCheck, Leaf, Award, MapPin,
  Search, Package, Sparkles, Scissors, Heart, ChevronRight
} from 'lucide-react'

// ── Images ────────────────────────────────────────────────────────────────
const HERO_IMGS = [
  'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=800&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=800&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=800&q=80&auto=format&fit=crop',
]

const PRODUCT_IMGS = [
  'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=400&q=75&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?w=400&q=75&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=400&q=75&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=75&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?w=400&q=75&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1520975954732-35dd22299614?w=400&q=75&auto=format&fit=crop',
]

const FABRIC_IMGS = PRODUCT_IMGS

// ── Motif categories ──────────────────────────────────────────────────────
const MOTIF_CONFIG = [
  { key:'kembang',        label:'Kembang',        emoji:'🌸', bg:'#FAE8DC', accent:'#9C4A1A' },
  { key:'geometris',      label:'Geometris',       emoji:'◆',  bg:'#EDE0CC', accent:'#5C4020' },
  { key:'banjar_classic', label:'Banjar Classic',  emoji:'🏛',  bg:'#FDF5DA', accent:'#8A6300' },
  { key:'naga_balimbur',  label:'Naga Balimbur',   emoji:'🐉',  bg:'#E4F1EC', accent:'#1A5040' },
  { key:'hiris_pudak',    label:'Hiris Pudak',     emoji:'🌿',  bg:'#EBF0E0', accent:'#3A5018' },
  { key:'awan_berarak',   label:'Awan Berarak',    emoji:'☁️',  bg:'#E4EDF8', accent:'#20386A' },
  { key:'tampuk_manggis', label:'Tampuk Manggis',  emoji:'🌺',  bg:'#F5E4EE', accent:'#7A1E5C' },
  { key:'daun_jeruju',    label:'Daun Jeruju',     emoji:'🍃',  bg:'#E8F0E4', accent:'#2C5020' },
]

// ── Product card ──────────────────────────────────────────────────────────
const ProductCard = ({ product, index }) => {
  const img = product.images?.find(i => i.is_primary)?.url
    || product.images?.[0]?.url
    || FABRIC_IMGS[index % FABRIC_IMGS.length]

  return (
    <Link
      to={`/products/${product.slug}`}
      className="group block"
      style={{
        animation: `fadeUp 0.5s ease both`,
        animationDelay: `${index * 0.07}s`,
      }}
    >
      {/* Image container */}
      <div
        className="relative overflow-hidden mb-3"
        style={{
          borderRadius: '14px',
          aspectRatio: '3/4',
          background: 'var(--c-sand-200)',
        }}
      >
        <img
          src={img} alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-108"
          style={{ transition: 'transform 0.5s cubic-bezier(0.25,0.46,0.45,0.94)' }}
          onError={e => { e.target.src = FABRIC_IMGS[index % FABRIC_IMGS.length] }}
        />

        {/* Top badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          <span className="badge badge-gold">Handmade</span>
          {product.is_custom_order && (
            <span className="badge badge-brown">Custom</span>
          )}
        </div>

        {/* Wishlist button */}
        <button
          className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200"
          style={{ background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(8px)' }}
          onClick={e => { e.preventDefault() }}
        >
          <Heart size={14} style={{ color: 'var(--c-brown-500)' }} />
        </button>

        {/* Hover reveal */}
        <div
          className="absolute inset-x-0 bottom-0 flex items-center justify-center py-3 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300"
          style={{ background: 'linear-gradient(0deg, rgba(42,27,18,0.82) 0%, transparent 100%)' }}
        >
          <span className="text-white text-xs font-semibold tracking-wide" style={{ fontFamily: 'var(--font-body)' }}>
            Lihat Detail →
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="px-1">
        <p className="text-xs truncate mb-0.5" style={{ color: 'var(--c-brown-300)', fontFamily: 'var(--font-body)' }}>
          {product.shop?.name}
        </p>
        <h3
          className="text-sm font-medium line-clamp-2 mb-2 leading-snug"
          style={{ color: 'var(--c-brown-800)', fontFamily: 'var(--font-body)' }}
        >
          {product.name}
        </h3>
        <div className="flex items-center justify-between">
          <p className="font-semibold text-sm" style={{ color: 'var(--c-brown-700)', fontFamily: 'var(--font-body)' }}>
            {formatRupiah(product.base_price)}
          </p>
          <div className="flex items-center gap-0.5">
            <Star size={10} fill="#D4A017" stroke="none" />
            <span className="text-xs" style={{ color: 'var(--c-brown-400)', fontFamily: 'var(--font-body)' }}>
              {(product.rating_avg || 0).toFixed(1)}
            </span>
          </div>
        </div>
      </div>
    </Link>
  )
}

const ProductSkeleton = () => (
  <div>
    <div className="skeleton mb-3" style={{ borderRadius: '14px', aspectRatio: '3/4' }} />
    <div className="px-1 space-y-2">
      <div className="skeleton h-3 w-1/2" />
      <div className="skeleton h-4 w-full" />
      <div className="skeleton h-4 w-3/4" />
      <div className="skeleton h-4 w-1/3" />
    </div>
  </div>
)

// ── MotifCard component ───────────────────────────────────────────────────
const MotifCard = ({ motif, index }) => (
  <Link
    to={`/products?motif_category=${motif.key}`}
    className="group relative flex flex-col items-center justify-center gap-2.5 py-5 px-3 rounded-2xl transition-all duration-200 hover:shadow-warm hover:-translate-y-1"
    style={{
      background: motif.bg,
      border: `1.5px solid ${motif.bg}`,
      animationDelay: `${index * 0.05}s`,
    }}
  >
    <span
      className="text-3xl transition-transform duration-300 group-hover:scale-110"
      style={{ filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.1))' }}
    >
      {motif.emoji}
    </span>
    <span
      className="text-xs font-semibold text-center leading-tight"
      style={{ color: motif.accent, fontFamily: 'var(--font-body)', letterSpacing: '0.01em' }}
    >
      {motif.label}
    </span>
    <ChevronRight
      size={12}
      className="absolute right-3 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity"
      style={{ color: motif.accent }}
    />
  </Link>
)

// ── CustomOrderBanner ─────────────────────────────────────────────────────
const CustomOrderBanner = () => (
  <div
    className="relative overflow-hidden rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-6"
    style={{
      background: 'linear-gradient(135deg, var(--c-brown-800) 0%, #5C3422 60%, #8A4E2A 100%)',
    }}
  >
    <div className="absolute inset-0 batik-bg opacity-15" />
    <div className="relative z-10">
      <div className="flex items-center gap-2 mb-3">
        <Scissors size={16} style={{ color: 'var(--c-gold-400)' }} />
        <span className="text-xs font-bold tracking-widest uppercase" style={{ color: 'var(--c-gold-400)', fontFamily: 'var(--font-body)' }}>
          Layanan Eksklusif
        </span>
      </div>
      <h3
        className="font-display text-2xl md:text-3xl font-semibold text-white mb-2"
        style={{ lineHeight: 1.2 }}
      >
        Pesan Sesuai<br />
        <span style={{ color: 'var(--c-gold-300)', fontStyle: 'italic' }}>Keinginan Anda</span>
      </h3>
      <p className="text-sm" style={{ color: 'rgba(255,255,255,0.65)', fontFamily: 'var(--font-body)', maxWidth: '380px' }}>
        Buat kain Sasirangan dengan motif, warna, dan ukuran yang Anda tentukan sendiri.
        Langsung dari tangan pengrajin pilihan.
      </p>
    </div>
    <div className="relative z-10 flex-shrink-0">
      <Link to="/products?is_custom_order=1" className="btn-gold flex items-center gap-2 whitespace-nowrap">
        <Scissors size={15} /> Pesan Custom Sekarang
      </Link>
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

  useEffect(() => {
    const t = setInterval(() => setHeroIdx(i => (i + 1) % HERO_IMGS.length), 5500)
    return () => clearInterval(t)
  }, [])

  return (
    <div style={{ background: 'var(--c-sand-100)' }}>

      {/* ══════════════════════════════════════════════════════
          HERO
      ══════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden" style={{ minHeight: '92vh', display: 'flex', alignItems: 'center' }}>

        {/* Background slideshow */}
        <div className="absolute inset-0">
          {HERO_IMGS.map((src, i) => (
            <div
              key={i}
              className="absolute inset-0 transition-opacity duration-1200"
              style={{ opacity: i === heroIdx ? 1 : 0, transitionDuration: '1.2s' }}
            >
              <img src={src} alt="" className="w-full h-full object-cover" />
            </div>
          ))}
          {/* Multi-layer overlay for depth */}
          <div className="absolute inset-0" style={{
            background: 'linear-gradient(110deg, rgba(30,17,10,0.93) 0%, rgba(50,32,20,0.88) 38%, rgba(80,50,35,0.65) 65%, rgba(30,17,10,0.45) 100%)'
          }} />
          {/* Batik pattern on top */}
          <div className="absolute inset-0 batik-bg" style={{ opacity: 0.22 }} />
          {/* Bottom fade */}
          <div className="absolute bottom-0 left-0 right-0 h-40" style={{
            background: 'linear-gradient(0deg, var(--c-sand-100) 0%, transparent 100%)'
          }} />
        </div>

        {/* Hero content */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 py-28">
          <div className="max-w-xl">

            {/* Badge */}
            <div
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-7"
              style={{
                background: 'rgba(212,160,23,0.16)',
                border: '1px solid rgba(212,160,23,0.4)',
                animation: 'fadeUp 0.6s ease both',
              }}
            >
              <Sparkles size={12} style={{ color: 'var(--c-gold-300)' }} />
              <span className="text-xs font-bold tracking-widest uppercase" style={{ color: 'var(--c-gold-300)', fontFamily: 'var(--font-body)' }}>
                Marketplace UMKM Banjar
              </span>
            </div>

            {/* Headline */}
            <h1
              className="font-display text-white mb-6"
              style={{
                fontSize: 'clamp(2.6rem, 6vw, 4rem)',
                fontWeight: 600,
                lineHeight: 1.08,
                letterSpacing: '-0.02em',
                animation: 'fadeUp 0.6s ease 0.1s both',
              }}
            >
              Warisan Motif<br />
              <span style={{ color: 'var(--c-gold-300)', fontStyle: 'italic' }}>Sasirangan</span><br />
              untuk Dunia
            </h1>

            <p
              className="text-base leading-relaxed mb-9"
              style={{
                color: 'rgba(255,255,255,0.68)',
                fontFamily: 'var(--font-body)',
                maxWidth: '420px',
                animation: 'fadeUp 0.6s ease 0.18s both',
              }}
            >
              Temukan kain Sasirangan autentik langsung dari tangan pengrajin UMKM Banjarmasin.
              Setiap helai menyimpan cerita, setiap motif mewariskan budaya.
            </p>

            {/* Search */}
            <div
              className="flex gap-2 max-w-md mb-7"
              style={{ animation: 'fadeUp 0.6s ease 0.26s both' }}
            >
              <div className="relative flex-1">
                <Search
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--c-brown-400)' }}
                />
                <input
                  value={searchQ}
                  onChange={e => setSearchQ(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && navigate(`/search?q=${searchQ}`)}
                  placeholder="Cari motif kembang, sarung, mukena..."
                  className="w-full pl-11 pr-4 py-3.5 text-sm outline-none"
                  style={{
                    background: 'rgba(255,255,255,0.96)',
                    color: 'var(--c-brown-800)',
                    fontFamily: 'var(--font-body)',
                    borderRadius: '9999px',
                    boxShadow: '0 4px 24px rgba(0,0,0,0.18)',
                    border: 'none',
                  }}
                />
              </div>
              <button
                onClick={() => navigate(`/search?q=${searchQ}`)}
                className="btn-gold px-6 flex-shrink-0"
              >
                Cari
              </button>
            </div>

            {/* CTA buttons */}
            <div
              className="flex flex-wrap gap-3 mb-10"
              style={{ animation: 'fadeUp 0.6s ease 0.34s both' }}
            >
              <Link to="/products" className="btn-primary flex items-center gap-2">
                Jelajahi Koleksi <ArrowRight size={16} />
              </Link>
              <Link
                to="/shops"
                className="btn-outline flex items-center gap-2"
                style={{ borderColor: 'rgba(255,255,255,0.38)', color: 'white' }}
              >
                <MapPin size={15} /> Temukan Pengrajin
              </Link>
            </div>

            {/* Trust badges */}
            <div
              className="flex flex-wrap gap-5"
              style={{ animation: 'fadeUp 0.6s ease 0.42s both' }}
            >
              {[
                { icon: ShieldCheck, label: 'Produk Terverifikasi' },
                { icon: Leaf,        label: 'Pewarna Alam' },
                { icon: Award,       label: 'Handmade UMKM' },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-2">
                  <Icon size={15} style={{ color: 'var(--c-gold-400)' }} />
                  <span className="text-xs font-medium" style={{ color: 'rgba(255,255,255,0.65)', fontFamily: 'var(--font-body)' }}>
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Floating product mosaic — right side, desktop only */}
        <div
          className="hidden lg:block absolute right-0 top-0 bottom-0 w-[38%]"
          style={{ animation: 'fadeUp 0.8s ease 0.3s both' }}
        >
          <div className="absolute inset-0 grid grid-cols-2 gap-2 p-8">
            {FABRIC_IMGS.slice(0, 4).map((img, i) => (
              <div
                key={i}
                className="relative overflow-hidden"
                style={{
                  borderRadius: '16px',
                  border: '2px solid rgba(255,255,255,0.1)',
                  aspectRatio: i % 2 === 0 ? '3/4' : '4/3',
                  transform: ['-2deg', '1.5deg', '1deg', '-1.5deg'][i],
                  boxShadow: '0 8px 32px rgba(0,0,0,0.25)',
                }}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
                <div
                  className="absolute inset-0"
                  style={{ background: 'linear-gradient(0deg, rgba(42,27,18,0.4) 0%, transparent 50%)' }}
                />
              </div>
            ))}
          </div>
          {/* Fade overlay on left edge */}
          <div
            className="absolute inset-y-0 left-0 w-24"
            style={{ background: 'linear-gradient(90deg, rgba(30,17,10,0.88) 0%, transparent 100%)' }}
          />
        </div>

        {/* Slide indicators */}
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          {HERO_IMGS.map((_, i) => (
            <button
              key={i}
              onClick={() => setHeroIdx(i)}
              className="rounded-full transition-all duration-400"
              style={{
                width: i === heroIdx ? '28px' : '7px',
                height: '7px',
                background: i === heroIdx ? 'var(--c-gold-400)' : 'rgba(255,255,255,0.3)',
                transitionDuration: '0.4s',
              }}
            />
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          STATS STRIP
      ══════════════════════════════════════════════════════ */}
      <section style={{ background: 'var(--c-brown-800)', position: 'relative', zIndex: 2, marginTop: '-1px' }}>
        <div className="divider-gold" />
        <div className="max-w-7xl mx-auto px-6 py-7 grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { num: '500+',   label: 'Pengrajin UMKM' },
            { num: '2.000+', label: 'Produk Sasirangan' },
            { num: '15+',    label: 'Motif Tradisional' },
            { num: '10K+',   label: 'Pembeli Puas' },
          ].map(s => (
            <div key={s.num} className="text-center">
              <p className="font-display text-2xl font-semibold" style={{ color: 'var(--c-gold-400)' }}>
                {s.num}
              </p>
              <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.5)', fontFamily: 'var(--font-body)' }}>
                {s.label}
              </p>
            </div>
          ))}
        </div>
        <div className="divider-gold" />
      </section>

      {/* ══════════════════════════════════════════════════════
          MOTIF CATEGORIES
      ══════════════════════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-6 py-18" style={{ paddingTop: '4.5rem', paddingBottom: '4.5rem' }}>
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="section-label mb-2">Jelajahi Motif</p>
            <h2 className="section-title">Kekayaan Motif Sasirangan</h2>
          </div>
          <Link to="/products" className="hidden md:flex items-center gap-1.5 text-sm font-medium hover:underline" style={{ color: 'var(--c-brown-500)', fontFamily: 'var(--font-body)' }}>
            Semua produk <ArrowRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-4 md:grid-cols-8 gap-3">
          {MOTIF_CONFIG.map((m, i) => (
            <MotifCard key={m.key} motif={m} index={i} />
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          CUSTOM ORDER BANNER
      ══════════════════════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-6 pb-16">
        <CustomOrderBanner />
      </section>

      {/* ══════════════════════════════════════════════════════
          FEATURED PRODUCTS
      ══════════════════════════════════════════════════════ */}
      <section className="py-16" style={{ background: 'white' }}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="section-label mb-2">Pilihan Terbaik</p>
              <h2 className="section-title">Produk Unggulan</h2>
            </div>
            <Link to="/products" className="btn-outline text-sm hidden md:flex items-center gap-2">
              Lihat Semua <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-4 gap-y-8">
            {loading
              ? Array(8).fill(0).map((_, i) => <ProductSkeleton key={i} />)
              : products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)
            }
          </div>

          <div className="mt-10 text-center md:hidden">
            <Link to="/products" className="btn-primary inline-flex items-center gap-2">
              Lihat Semua Produk <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          COLLECTIONS
      ══════════════════════════════════════════════════════ */}
      {collections.length > 0 && (
        <section className="max-w-7xl mx-auto px-6 py-16">
          <div className="text-center mb-10">
            <p className="section-label mb-2">Tema Pilihan</p>
            <h2 className="section-title">Koleksi Spesial</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {collections.slice(0, 6).map((col, i) => (
              <Link
                key={col.id}
                to={`/products?collection=${col.slug}`}
                className="group relative rounded-2xl overflow-hidden"
                style={{
                  aspectRatio: i === 0 ? '16/7' : '4/3',
                  gridColumn: i === 0 ? 'span 2 / span 2' : undefined,
                }}
              >
                <img
                  src={col.banner_image || FABRIC_IMGS[i % FABRIC_IMGS.length]}
                  alt={col.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div
                  className="absolute inset-0 flex items-end p-5"
                  style={{ background: 'linear-gradient(0deg, rgba(42,27,18,0.8) 0%, transparent 60%)' }}
                >
                  <div>
                    <h3 className="font-display text-white text-lg font-semibold leading-tight">
                      {col.name}
                    </h3>
                    <span
                      className="inline-flex items-center gap-1 mt-2 text-xs font-semibold"
                      style={{ color: 'var(--c-gold-300)', fontFamily: 'var(--font-body)' }}
                    >
                      Lihat Koleksi <ArrowRight size={12} />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════════════
          HOW IT WORKS
      ══════════════════════════════════════════════════════ */}
      <section className="py-16" style={{ background: 'var(--c-sand-200)' }}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <p className="section-label mb-2">Cara Berbelanja</p>
            <h2 className="section-title">Mudah &amp; Terpercaya</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { step: '01', title: 'Pilih Produk', desc: 'Jelajahi ribuan produk Sasirangan dari pengrajin terverifikasi' },
              { step: '02', title: 'Pesan &amp; Bayar', desc: 'Pembayaran aman dengan berbagai metode yang tersedia' },
              { step: '03', title: 'Diproses', desc: 'Pengrajin memproses pesanan Anda dengan penuh perhatian' },
              { step: '04', title: 'Terima Produk', desc: 'Produk dikirim langsung ke pintu Anda di seluruh Indonesia' },
            ].map((item, i) => (
              <div key={i} className="text-center">
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4"
                  style={{ background: 'var(--c-brown-800)' }}
                >
                  <span className="font-display font-semibold text-sm" style={{ color: 'var(--c-gold-400)' }}>
                    {item.step}
                  </span>
                </div>
                <h4 className="font-display text-base font-semibold mb-2" style={{ color: 'var(--c-brown-800)' }}
                  dangerouslySetInnerHTML={{ __html: item.title }} />
                <p className="text-xs leading-relaxed" style={{ color: 'var(--c-brown-400)', fontFamily: 'var(--font-body)' }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          SELLER CTA
      ══════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden" style={{ background: 'var(--c-brown-800)' }}>
        <div className="absolute inset-0 batik-bg opacity-20" />
        <div className="divider-gold" />
        <div className="relative z-10 max-w-4xl mx-auto px-6 py-16 text-center">
          <Package size={36} className="mx-auto mb-5" style={{ color: 'var(--c-gold-400)' }} />
          <h2 className="font-display text-3xl md:text-4xl font-semibold text-white mb-4">
            Anda Pengrajin Sasirangan?
          </h2>
          <p
            className="text-base mb-8 mx-auto"
            style={{ color: 'rgba(255,255,255,0.62)', fontFamily: 'var(--font-body)', maxWidth: '440px' }}
          >
            Bergabunglah dengan ratusan pengrajin UMKM Banjar. Jual produk Anda ke seluruh Indonesia secara gratis.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link to="/register?role=seller" className="btn-gold flex items-center gap-2">
              Mulai Jual Sekarang <ArrowRight size={16} />
            </Link>
            <Link
              to="/shops"
              className="btn-outline flex items-center gap-2"
              style={{ borderColor: 'rgba(255,255,255,0.32)', color: 'white' }}
            >
              Lihat Pengrajin Aktif
            </Link>
          </div>
        </div>
        <div className="divider-gold" />
      </section>

    </div>
  )
}