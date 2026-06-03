import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import useAuthStore from '../../store/authStore'
import { formatRupiah, formatDate, getStatusBadge } from '../../utils/helpers'
import {
  Package, Heart, ShoppingCart, MapPin,
  ArrowRight, Clock, CheckCircle, Truck, Star
} from 'lucide-react'

const FABRIC_IMGS = [
  'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=400&q=75',
  'https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?w=400&q=75',
  'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=400&q=75',
]

export default function BuyerDashboard() {
  const { user } = useAuthStore()
  const [orders,   setOrders]   = useState([])
  const [wishlist, setWishlist] = useState([])
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/buyer/orders?per_page=5'),
      api.get('/buyer/wishlist?per_page=4'),
    ]).then(([o, w]) => {
      setOrders(o.data.data || [])
      setWishlist(w.data.data || [])
    }).finally(() => setLoading(false))
  }, [])

  const quickLinks = [
    { to:'/buyer/orders',    icon: Package,      label:'Pesanan',   color:'#9C6644' },
    { to:'/buyer/cart',      icon: ShoppingCart, label:'Keranjang', color:'#5C4033' },
    { to:'/buyer/wishlist',  icon: Heart,        label:'Wishlist',  color:'#C47A56' },
    { to:'/buyer/addresses', icon: MapPin,       label:'Alamat',    color:'#3A5020' },
  ]

  return (
    <div className="space-y-6">

      {/* ── Welcome banner ─────────────────────────────────────── */}
      <div className="relative rounded-3xl overflow-hidden anim-fade-up"
        style={{background:'linear-gradient(120deg, var(--c-brown-800) 0%, var(--c-brown-700) 60%, var(--c-brown-500) 100%)'}}>
        {/* Batik overlay */}
        <div className="absolute inset-0 batik-bg opacity-20"/>
        {/* Fabric image accent */}
        <div className="absolute right-0 top-0 bottom-0 w-48 hidden md:block">
          <img src={FABRIC_IMGS[0]} alt="" className="w-full h-full object-cover opacity-20"/>
          <div className="absolute inset-0" style={{background:'linear-gradient(90deg, var(--c-brown-800), transparent)'}}/>
        </div>
        <div className="relative z-10 px-6 py-8">
          <p className="text-xs uppercase tracking-widest font-semibold mb-1"
            style={{color:'var(--c-gold-300)', fontFamily:'var(--font-body)'}}>
            Selamat Datang Kembali
          </p>
          <h1 className="font-display text-2xl font-semibold text-white mb-2">
            {user?.name} 👋
          </h1>
          <p className="text-sm" style={{color:'rgba(255,255,255,0.65)', fontFamily:'var(--font-body)'}}>
            Temukan koleksi Sasirangan terbaru dari pengrajin UMKM Banjar.
          </p>
          <Link to="/products"
            className="inline-flex items-center gap-2 mt-5 btn-gold text-sm">
            Jelajahi Produk <ArrowRight size={15}/>
          </Link>
        </div>
      </div>

      {/* ── Quick links ────────────────────────────────────────── */}
      <div className="grid grid-cols-4 gap-3 anim-fade-up anim-delay-1">
        {quickLinks.map(({ to, icon: Icon, label, color }) => (
          <Link key={to} to={to}
            className="card p-4 flex flex-col items-center gap-2 text-center hover:scale-105 transition-transform">
            <div className="w-11 h-11 rounded-2xl flex items-center justify-center"
              style={{background: color + '18'}}>
              <Icon size={20} style={{color}}/>
            </div>
            <span className="text-xs font-medium" style={{color:'var(--c-brown-600)', fontFamily:'var(--font-body)'}}>
              {label}
            </span>
          </Link>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">

        {/* ── Recent orders ───────────────────────────────────── */}
        <div className="card overflow-hidden anim-fade-up anim-delay-2">
          <div className="flex items-center justify-between px-5 py-4 border-b"
            style={{borderColor:'var(--c-sand-200)'}}>
            <h2 className="font-display text-lg font-semibold" style={{color:'var(--c-brown-800)'}}>
              Pesanan Terbaru
            </h2>
            <Link to="/buyer/orders"
              className="text-xs flex items-center gap-1 hover:underline"
              style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)'}}>
              Semua <ArrowRight size={12}/>
            </Link>
          </div>
          <div className="divide-y" style={{divideColor:'var(--c-sand-200)'}}>
            {loading ? (
              Array(3).fill(0).map((_,i) => (
                <div key={i} className="px-5 py-4 flex items-center gap-3">
                  <div className="skeleton h-10 w-10 rounded-xl flex-shrink-0"/>
                  <div className="flex-1 space-y-2">
                    <div className="skeleton h-3 w-1/3"/>
                    <div className="skeleton h-3 w-2/3"/>
                  </div>
                </div>
              ))
            ) : orders.length === 0 ? (
              <div className="px-5 py-12 text-center">
                <Package size={32} className="mx-auto mb-2" style={{color:'var(--c-brown-200)'}}/>
                <p className="text-sm" style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
                  Belum ada pesanan
                </p>
                <Link to="/products" className="mt-3 inline-block text-xs underline"
                  style={{color:'var(--c-brown-500)'}}>
                  Mulai belanja
                </Link>
              </div>
            ) : orders.map(order => {
              const st = getStatusBadge(order.status)
              const statusIcon = order.status === 'completed' ? CheckCircle
                : order.status === 'shipped' ? Truck : Clock
              const StatusIcon = statusIcon
              return (
                <Link key={order.id} to={`/buyer/orders/${order.id}`}
                  className="flex items-center gap-3 px-5 py-3.5 hover:bg-sand-100 transition-colors">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{
                      background: order.status === 'completed' ? '#ECFDF5'
                        : order.status === 'shipped' ? '#EEF2FF' : '#FFFBEB'
                    }}>
                    <StatusIcon size={17} style={{
                      color: order.status === 'completed' ? '#065F46'
                        : order.status === 'shipped' ? '#3730A3' : '#92400E'
                    }}/>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate"
                      style={{color:'var(--c-brown-800)', fontFamily:'var(--font-body)'}}>
                      {order.order_code}
                    </p>
                    <p className="text-xs" style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)'}}>
                      {formatDate(order.created_at)}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-semibold"
                      style={{color:'var(--c-brown-700)', fontFamily:'var(--font-body)'}}>
                      {formatRupiah(order.total_amount)}
                    </p>
                    <span className={`badge mt-0.5 ${
                      order.status === 'completed' ? 'badge-green' :
                      order.status === 'cancelled' ? 'badge-red' :
                      order.status === 'shipped'   ? 'badge-brown' : 'badge-amber'
                    }`}>{st.label}</span>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>

        {/* ── Wishlist preview ───────────────────────────────── */}
        <div className="card overflow-hidden anim-fade-up anim-delay-3">
          <div className="flex items-center justify-between px-5 py-4 border-b"
            style={{borderColor:'var(--c-sand-200)'}}>
            <h2 className="font-display text-lg font-semibold" style={{color:'var(--c-brown-800)'}}>
              Wishlist Saya
            </h2>
            <Link to="/buyer/wishlist"
              className="text-xs flex items-center gap-1 hover:underline"
              style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)'}}>
              Semua <ArrowRight size={12}/>
            </Link>
          </div>
          {loading ? (
            <div className="grid grid-cols-2 gap-3 p-5">
              {Array(4).fill(0).map((_,i) => (
                <div key={i} className="skeleton rounded-xl" style={{aspectRatio:'1'}}/>
              ))}
            </div>
          ) : wishlist.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <Heart size={32} className="mx-auto mb-2" style={{color:'var(--c-brown-200)'}}/>
              <p className="text-sm" style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
                Wishlist masih kosong
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 p-4">
              {wishlist.map((item, i) => {
                const p   = item.product
                const img = p?.images?.[0]?.url || p?.images?.[0]?.image_url
                  || FABRIC_IMGS[i % FABRIC_IMGS.length]
                return (
                  <Link key={item.id} to={`/products/${p?.slug}`}
                    className="group rounded-2xl overflow-hidden relative"
                    style={{aspectRatio:'1', background:'var(--c-sand-200)'}}>
                    <img src={img} alt={p?.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"/>
                    <div className="absolute inset-0 flex items-end p-2.5"
                      style={{background:'linear-gradient(0deg, rgba(42,27,18,0.65) 0%, transparent 60%)'}}>
                      <div>
                        <p className="text-white text-xs font-medium line-clamp-1"
                          style={{fontFamily:'var(--font-body)'}}>
                          {p?.name}
                        </p>
                        <p className="text-xs font-semibold"
                          style={{color:'var(--c-gold-300)', fontFamily:'var(--font-body)'}}>
                          {formatRupiah(p?.base_price)}
                        </p>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}