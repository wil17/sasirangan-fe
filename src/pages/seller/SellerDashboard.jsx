import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import { formatRupiah, formatDate, getStatusBadge } from '../../utils/helpers'
import {
  TrendingUp, Package, ShoppingBag, Star,
  ArrowRight, Clock, CheckCircle, Truck,
  ChevronUp, BarChart2, Zap, AlertCircle
} from 'lucide-react'

const sellerDashboardAPI = { get: () => api.get('/seller/dashboard') }

// ── Stat Card ─────────────────────────────────────────────────────────────
const StatCard = ({ icon: Icon, label, value, sub, accentColor, trend, delay }) => (
  <div
    className="card p-5 relative overflow-hidden"
    style={{ animation: 'fadeUp 0.5s ease both', animationDelay: delay }}
  >
    {/* Subtle accent band */}
    <div
      className="absolute top-0 left-0 right-0 h-1 rounded-t-xl"
      style={{ background: `linear-gradient(90deg, ${accentColor}80, ${accentColor}30)` }}
    />

    <div className="flex items-start justify-between mb-4">
      <div
        className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0"
        style={{ background: accentColor + '18' }}
      >
        <Icon size={20} style={{ color: accentColor }} />
      </div>
      {trend !== undefined && (
        <div
          className="flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full"
          style={{
            background: trend >= 0 ? '#ECFDF5' : '#FEF2F2',
            color: trend >= 0 ? '#065F46' : '#991B1B',
          }}
        >
          <ChevronUp size={11} style={{ transform: trend < 0 ? 'rotate(180deg)' : undefined }} />
          {Math.abs(trend)}%
        </div>
      )}
    </div>

    <p
      className="font-display text-2xl font-semibold leading-none mb-1"
      style={{ color: 'var(--c-brown-800)' }}
    >
      {value}
    </p>
    <p className="text-sm font-medium" style={{ color: 'var(--c-brown-500)', fontFamily: 'var(--font-body)' }}>
      {label}
    </p>
    {sub && (
      <p className="text-xs mt-1" style={{ color: 'var(--c-brown-300)', fontFamily: 'var(--font-body)' }}>
        {sub}
      </p>
    )}
  </div>
)

// ── Order Status Pill ─────────────────────────────────────────────────────
const StatusPill = ({ label, count, icon: Icon, color }) => (
  <div
    className="flex items-center gap-3 px-4 py-3 rounded-2xl"
    style={{ background: color + '12', border: `1px solid ${color}25` }}
  >
    <div
      className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
      style={{ background: color + '20' }}
    >
      <Icon size={16} style={{ color }} />
    </div>
    <div>
      <p className="font-display text-xl font-semibold leading-none" style={{ color: 'var(--c-brown-800)' }}>
        {count}
      </p>
      <p className="text-xs mt-0.5" style={{ color: 'var(--c-brown-400)', fontFamily: 'var(--font-body)' }}>
        {label}
      </p>
    </div>
  </div>
)

// ── Top Product Row ───────────────────────────────────────────────────────
const TopProductRow = ({ product, rank }) => (
  <div className="flex items-center gap-3 py-2.5 border-b last:border-0" style={{ borderColor: 'var(--c-sand-200)' }}>
    <span
      className="w-6 text-center font-display text-sm font-semibold flex-shrink-0"
      style={{ color: rank <= 3 ? 'var(--c-gold-400)' : 'var(--c-brown-300)' }}
    >
      {rank}
    </span>
    <div
      className="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center"
      style={{ background: 'var(--c-sand-200)' }}
    >
      {product.image
        ? <img src={product.image} alt="" className="w-full h-full object-cover" />
        : <span className="text-xl">🧵</span>
      }
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-sm font-medium truncate" style={{ color: 'var(--c-brown-800)', fontFamily: 'var(--font-body)' }}>
        {product.name}
      </p>
      <p className="text-xs" style={{ color: 'var(--c-brown-400)', fontFamily: 'var(--font-body)' }}>
        {product.sales_count} terjual
      </p>
    </div>
    <p className="text-sm font-semibold flex-shrink-0" style={{ color: 'var(--c-brown-700)', fontFamily: 'var(--font-body)' }}>
      {formatRupiah(product.base_price)}
    </p>
  </div>
)

// ── Loading Skeleton ──────────────────────────────────────────────────────
const DashboardSkeleton = () => (
  <div className="space-y-6">
    <div>
      <div className="skeleton h-4 w-32 mb-2" />
      <div className="skeleton h-7 w-48" />
    </div>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {Array(4).fill(0).map((_, i) => (
        <div key={i} className="card p-5">
          <div className="skeleton h-11 w-11 rounded-2xl mb-4" />
          <div className="skeleton h-6 w-2/3 mb-2" />
          <div className="skeleton h-3 w-full" />
        </div>
      ))}
    </div>
    <div className="grid md:grid-cols-2 gap-6">
      <div className="card p-5"><div className="skeleton h-40 w-full" /></div>
      <div className="card p-5"><div className="skeleton h-40 w-full" /></div>
    </div>
  </div>
)

// ══════════════════════════════════════════════════════════════════════════
export default function SellerDashboard() {
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    sellerDashboardAPI.get()
      .then(r => setData(r.data.data))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <DashboardSkeleton />

  const s = data || {}

  return (
    <div className="space-y-6">

      {/* ── Header ─────────────────────────────────────────────────── */}
      <div
        className="flex items-center justify-between"
        style={{ animation: 'fadeUp 0.4s ease both' }}
      >
        <div>
          <p className="section-label mb-1">Selamat datang kembali</p>
          <h1
            className="font-display text-2xl font-semibold"
            style={{ color: 'var(--c-brown-800)' }}
          >
            {s.shop?.name || 'Dashboard Penjual'}
          </h1>
        </div>

        {/* Quick actions */}
        <div className="hidden md:flex items-center gap-2">
          <Link to="/seller/products" className="btn-ghost flex items-center gap-1.5 text-sm">
            <Package size={15} /> Kelola Produk
          </Link>
          <Link to="/seller/orders" className="btn-primary flex items-center gap-1.5 text-sm">
            <ShoppingBag size={15} /> Pesanan Masuk
            {s.orders?.pending > 0 && (
              <span
                className="inline-flex items-center justify-center w-5 h-5 rounded-full text-xs font-bold"
                style={{ background: '#EF4444', color: 'white', fontSize: '0.65rem' }}
              >
                {s.orders.pending}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* ── Pending alert ──────────────────────────────────────────── */}
      {s.orders?.pending > 0 && (
        <div
          className="flex items-center gap-3 px-5 py-3.5 rounded-2xl"
          style={{
            background: 'linear-gradient(135deg, #FFF8E6 0%, #FFF3D0 100%)',
            border: '1.5px solid #F5DC80',
            animation: 'fadeUp 0.4s ease 0.05s both',
          }}
        >
          <AlertCircle size={18} style={{ color: '#D4A017', flexShrink: 0 }} />
          <p className="text-sm" style={{ color: 'var(--c-brown-700)', fontFamily: 'var(--font-body)' }}>
            Ada <strong>{s.orders.pending} pesanan</strong> menunggu konfirmasi Anda.
          </p>
          <Link
            to="/seller/orders?status=pending"
            className="ml-auto flex items-center gap-1 text-xs font-semibold whitespace-nowrap"
            style={{ color: '#8A6500', fontFamily: 'var(--font-body)' }}
          >
            Konfirmasi Sekarang <ArrowRight size={12} />
          </Link>
        </div>
      )}

      {/* ── Stat cards ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            icon: TrendingUp, accentColor: '#D4A017',
            label: 'Pendapatan Bulan Ini',
            value: formatRupiah(s.revenue?.this_month || 0),
            sub: `Total semua waktu: ${formatRupiah(s.revenue?.all || 0)}`,
            delay: '0s',
          },
          {
            icon: ShoppingBag, accentColor: '#5C4033',
            label: 'Total Pesanan',
            value: s.orders?.total || 0,
            sub: `${s.orders?.pending || 0} menunggu konfirmasi`,
            delay: '0.07s',
          },
          {
            icon: Package, accentColor: '#1A6B4A',
            label: 'Total Produk',
            value: s.shop?.total_products || 0,
            sub: 'Produk aktif di katalog',
            delay: '0.14s',
          },
          {
            icon: Star, accentColor: '#9C6644',
            label: 'Rating Toko',
            value: (s.shop?.rating_avg || 0).toFixed(1) + ' ★',
            sub: `${s.shop?.total_sales || 0} total penjualan`,
            delay: '0.21s',
          },
        ].map(card => <StatCard key={card.label} {...card} />)}
      </div>

      {/* ── Order status + Top products ────────────────────────────── */}
      <div className="grid md:grid-cols-2 gap-6">

        {/* Order status breakdown */}
        <div
          className="card p-5"
          style={{ animation: 'fadeUp 0.5s ease 0.28s both' }}
        >
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-display text-lg font-semibold" style={{ color: 'var(--c-brown-800)' }}>
              Status Pesanan
            </h3>
            <Link
              to="/seller/orders"
              className="flex items-center gap-1 text-xs font-medium hover:underline"
              style={{ color: 'var(--c-brown-400)', fontFamily: 'var(--font-body)' }}
            >
              Kelola <ArrowRight size={12} />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { label: 'Menunggu',  count: s.orders?.pending    || 0, icon: Clock,       color: '#D4A017' },
              { label: 'Diproses',  count: s.orders?.processing || 0, icon: Zap,         color: '#5C4033' },
              { label: 'Dikirim',   count: s.orders?.shipped    || 0, icon: Truck,       color: '#2D3A8C' },
              { label: 'Selesai',   count: s.orders?.completed  || 0, icon: CheckCircle, color: '#1A6B4A' },
            ].map(item => <StatusPill key={item.label} {...item} />)}
          </div>

          {/* Mini bar viz */}
          <div className="mt-5 pt-4 border-t" style={{ borderColor: 'var(--c-sand-200)' }}>
            <div className="flex items-center gap-1 h-2 rounded-full overflow-hidden">
              {[
                { count: s.orders?.pending    || 0, color: '#D4A017' },
                { count: s.orders?.processing || 0, color: '#5C4033' },
                { count: s.orders?.shipped    || 0, color: '#2D3A8C' },
                { count: s.orders?.completed  || 0, color: '#1A6B4A' },
              ].map((seg, i) => {
                const total = (s.orders?.total || 1)
                const pct = Math.max((seg.count / total) * 100, seg.count ? 4 : 0)
                return (
                  <div key={i} style={{ width: `${pct}%`, background: seg.color, height: '100%', minWidth: seg.count ? '4%' : 0 }} />
                )
              })}
            </div>
            <p className="text-xs mt-2" style={{ color: 'var(--c-brown-300)', fontFamily: 'var(--font-body)' }}>
              Total {s.orders?.total || 0} pesanan
            </p>
          </div>
        </div>

        {/* Top products */}
        <div
          className="card p-5"
          style={{ animation: 'fadeUp 0.5s ease 0.35s both' }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg font-semibold" style={{ color: 'var(--c-brown-800)' }}>
              Produk Terlaris
            </h3>
            <Link
              to="/seller/products"
              className="flex items-center gap-1 text-xs font-medium hover:underline"
              style={{ color: 'var(--c-brown-400)', fontFamily: 'var(--font-body)' }}
            >
              Semua <ArrowRight size={12} />
            </Link>
          </div>

          <div>
            {(s.top_products || []).slice(0, 5).map((p, i) => (
              <TopProductRow key={p.id} product={p} rank={i + 1} />
            ))}
            {(!s.top_products || s.top_products.length === 0) && (
              <div className="flex flex-col items-center justify-center py-10 gap-3">
                <BarChart2 size={32} style={{ color: 'var(--c-brown-200)' }} />
                <p className="text-sm text-center" style={{ color: 'var(--c-brown-300)', fontFamily: 'var(--font-body)' }}>
                  Belum ada data penjualan.<br />Mulai tambah produk!
                </p>
                <Link to="/seller/products" className="btn-ghost text-sm flex items-center gap-1.5">
                  <Package size={14} /> Kelola Produk
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Recent orders table ─────────────────────────────────────── */}
      <div
        className="card overflow-hidden"
        style={{ animation: 'fadeUp 0.5s ease 0.42s both' }}
      >
        <div
          className="flex items-center justify-between px-6 py-4 border-b"
          style={{ borderColor: 'var(--c-sand-200)' }}
        >
          <h3 className="font-display text-lg font-semibold" style={{ color: 'var(--c-brown-800)' }}>
            Pesanan Terbaru
          </h3>
          <Link to="/seller/orders" className="btn-ghost text-sm flex items-center gap-1">
            Lihat Semua <ArrowRight size={14} />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ background: 'var(--c-sand-100)' }}>
                {['Kode Pesanan', 'Pembeli', 'Total', 'Status', 'Tanggal'].map(h => (
                  <th
                    key={h}
                    className="text-left px-6 py-3 text-xs font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--c-brown-400)', fontFamily: 'var(--font-body)' }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(s.recent_orders || []).slice(0, 6).map(order => {
                const st = getStatusBadge(order.status)
                return (
                  <tr
                    key={order.id}
                    className="border-t transition-colors hover:bg-sand-50"
                    style={{ borderColor: 'var(--c-sand-200)' }}
                  >
                    <td className="px-6 py-3.5">
                      <Link
                        to={`/seller/orders/${order.id}`}
                        className="text-sm font-semibold hover:underline"
                        style={{ color: 'var(--c-brown-700)', fontFamily: 'var(--font-body)' }}
                      >
                        {order.order_code}
                      </Link>
                    </td>
                    <td className="px-6 py-3.5">
                      <p className="text-sm" style={{ color: 'var(--c-brown-600)', fontFamily: 'var(--font-body)' }}>
                        {order.buyer?.name || '-'}
                      </p>
                    </td>
                    <td className="px-6 py-3.5">
                      <p className="text-sm font-semibold" style={{ color: 'var(--c-brown-700)', fontFamily: 'var(--font-body)' }}>
                        {formatRupiah(order.total_amount)}
                      </p>
                    </td>
                    <td className="px-6 py-3.5">
                      <span className={`badge ${
                        order.status === 'completed' ? 'badge-green' :
                        order.status === 'cancelled' ? 'badge-red' :
                        order.status === 'shipped'   ? 'badge-brown' : 'badge-amber'
                      }`}>
                        {st.label}
                      </span>
                    </td>
                    <td className="px-6 py-3.5">
                      <p className="text-xs" style={{ color: 'var(--c-brown-300)', fontFamily: 'var(--font-body)' }}>
                        {formatDate(order.created_at)}
                      </p>
                    </td>
                  </tr>
                )
              })}
              {(!s.recent_orders || s.recent_orders.length === 0) && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <ShoppingBag size={32} className="mx-auto mb-3" style={{ color: 'var(--c-brown-200)' }} />
                    <p className="text-sm" style={{ color: 'var(--c-brown-300)', fontFamily: 'var(--font-body)' }}>
                      Belum ada pesanan masuk
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  )
}