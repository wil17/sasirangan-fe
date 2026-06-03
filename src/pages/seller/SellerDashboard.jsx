import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import { formatRupiah, formatDate, getStatusBadge } from '../../utils/helpers'
import {
  TrendingUp, Package, ShoppingBag, Star,
  ArrowRight, Clock, CheckCircle, Truck
} from 'lucide-react'

// ── inline API helper ──────────────────────────────────────────────────────
const sellerDashboardAPI = { get: () => api.get('/seller/dashboard') }

const StatCard = ({ icon: Icon, label, value, sub, color, delay }) => (
  <div className="card p-5 anim-fade-up" style={{animationDelay: delay, opacity:0}}>
    <div className="flex items-start justify-between mb-3">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center"
        style={{background: color + '22'}}>
        <Icon size={20} style={{color}}/>
      </div>
    </div>
    <p className="font-display text-2xl font-semibold leading-none mb-1" style={{color:'var(--c-brown-800)'}}>
      {value}
    </p>
    <p className="text-sm font-medium" style={{color:'var(--c-brown-500)', fontFamily:'var(--font-body)'}}>{label}</p>
    {sub && <p className="text-xs mt-0.5" style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>{sub}</p>}
  </div>
)

const OrderStatusCard = ({ status, count, icon: Icon, color }) => (
  <div className="flex items-center gap-3 p-3 rounded-xl" style={{background: color + '15'}}>
    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{background: color + '22'}}>
      <Icon size={16} style={{color}}/>
    </div>
    <div>
      <p className="font-display text-lg font-semibold leading-none" style={{color:'var(--c-brown-800)'}}>{count}</p>
      <p className="text-xs" style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)'}}>{status}</p>
    </div>
  </div>
)

export default function SellerDashboard() {
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    sellerDashboardAPI.get()
      .then(r => setData(r.data.data))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array(4).fill(0).map((_,i) => (
          <div key={i} className="card p-5">
            <div className="skeleton h-10 w-10 rounded-xl mb-3"/>
            <div className="skeleton h-6 w-1/2 mb-1"/>
            <div className="skeleton h-3 w-3/4"/>
          </div>
        ))}
      </div>
    </div>
  )

  const stats = data || {}

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="anim-fade-up">
        <p className="section-label mb-1">Selamat datang kembali</p>
        <h1 className="font-display text-2xl font-semibold" style={{color:'var(--c-brown-800)'}}>
          {stats.shop?.name || 'Dashboard Penjual'}
        </h1>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            icon: TrendingUp, color:'#D4A017',
            label:'Pendapatan Bulan Ini',
            value: formatRupiah(stats.revenue?.this_month || 0),
            sub: `Total: ${formatRupiah(stats.revenue?.all || 0)}`,
            delay:'0s',
          },
          {
            icon: ShoppingBag, color:'#5C4033',
            label:'Total Pesanan',
            value: stats.orders?.total || 0,
            sub: `${stats.orders?.pending || 0} menunggu konfirmasi`,
            delay:'0.08s',
          },
          {
            icon: Package, color:'#1A5C4A',
            label:'Total Produk',
            value: stats.shop?.total_products || 0,
            sub: 'Produk aktif',
            delay:'0.16s',
          },
          {
            icon: Star, color:'#9C6644',
            label:'Rating Toko',
            value: (stats.shop?.rating_avg || 0).toFixed(1) + ' ★',
            sub: `${stats.shop?.total_sales || 0} total penjualan`,
            delay:'0.24s',
          },
        ].map(s => <StatCard key={s.label} {...s}/>)}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Order status breakdown */}
        <div className="card p-5 anim-fade-up anim-delay-3">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg font-semibold" style={{color:'var(--c-brown-800)'}}>Status Pesanan</h3>
            <Link to="/seller/orders" className="text-xs flex items-center gap-1 hover:underline"
              style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)'}}>
              Kelola <ArrowRight size={12}/>
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[
              { status:'Menunggu',  count: stats.orders?.pending    || 0, icon: Clock,         color:'#D4A017' },
              { status:'Diproses',  count: stats.orders?.processing || 0, icon: Package,       color:'#5C4033' },
              { status:'Dikirim',   count: stats.orders?.shipped    || 0, icon: Truck,         color:'#2D3A8C' },
              { status:'Selesai',   count: stats.orders?.completed  || 0, icon: CheckCircle,   color:'#1A5C4A' },
            ].map(s => <OrderStatusCard key={s.status} {...s}/>)}
          </div>
        </div>

        {/* Top products */}
        <div className="card p-5 anim-fade-up anim-delay-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg font-semibold" style={{color:'var(--c-brown-800)'}}>Produk Terlaris</h3>
            <Link to="/seller/products" className="text-xs flex items-center gap-1 hover:underline"
              style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)'}}>
              Semua <ArrowRight size={12}/>
            </Link>
          </div>
          <div className="space-y-3">
            {(stats.top_products || []).slice(0,5).map((p, i) => (
              <div key={p.id} className="flex items-center gap-3">
                <span className="text-xs font-bold w-5 text-right flex-shrink-0"
                  style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
                  {i+1}
                </span>
                <div className="w-10 h-10 rounded-xl overflow-hidden bg-sand-200 flex-shrink-0">
                  {p.image
                    ? <img src={p.image} alt="" className="w-full h-full object-cover"/>
                    : <div className="w-full h-full flex items-center justify-center text-lg">🧵</div>
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate" style={{color:'var(--c-brown-800)', fontFamily:'var(--font-body)'}}>{p.name}</p>
                  <p className="text-xs" style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)'}}>{p.sales_count} terjual</p>
                </div>
                <p className="text-sm font-semibold flex-shrink-0" style={{color:'var(--c-brown-700)', fontFamily:'var(--font-body)'}}>
                  {formatRupiah(p.base_price)}
                </p>
              </div>
            ))}
            {(!stats.top_products || stats.top_products.length === 0) && (
              <p className="text-sm text-center py-4" style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
                Belum ada data penjualan
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Recent orders */}
      <div className="card overflow-hidden anim-fade-up anim-delay-5">
        <div className="flex items-center justify-between px-5 py-4 border-b" style={{borderColor:'var(--c-sand-200)'}}>
          <h3 className="font-display text-lg font-semibold" style={{color:'var(--c-brown-800)'}}>Pesanan Terbaru</h3>
          <Link to="/seller/orders" className="btn-ghost text-sm flex items-center gap-1">
            Lihat Semua <ArrowRight size={14}/>
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{background:'var(--c-sand-100)'}}>
                {['Kode Pesanan','Pembeli','Total','Status','Tanggal'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wider"
                    style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)'}}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(stats.recent_orders || []).slice(0,6).map((order, i) => {
                const st = getStatusBadge(order.status)
                return (
                  <tr key={order.id} className="border-t hover:bg-sand-100 transition-colors"
                    style={{borderColor:'var(--c-sand-200)'}}>
                    <td className="px-5 py-3.5">
                      <Link to={`/seller/orders/${order.id}`}
                        className="text-sm font-medium hover:underline"
                        style={{color:'var(--c-brown-700)', fontFamily:'var(--font-body)'}}>
                        {order.order_code}
                      </Link>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-sm" style={{color:'var(--c-brown-600)', fontFamily:'var(--font-body)'}}>
                        {order.buyer?.name || '-'}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-sm font-semibold" style={{color:'var(--c-brown-700)', fontFamily:'var(--font-body)'}}>
                        {formatRupiah(order.total_amount)}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`badge ${
                        order.status === 'completed' ? 'badge-green' :
                        order.status === 'cancelled' ? 'badge-red' :
                        order.status === 'shipped'   ? 'badge-brown' : 'badge-amber'
                      }`}>{st.label}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-xs" style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
                        {formatDate(order.created_at)}
                      </p>
                    </td>
                  </tr>
                )
              })}
              {(!stats.recent_orders || stats.recent_orders.length === 0) && (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-sm" style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
                    Belum ada pesanan masuk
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