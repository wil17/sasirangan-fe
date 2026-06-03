import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import useAuthStore from '../../store/authStore'
import {
  LayoutDashboard as Dash,
  Package as Pkg,
  ShoppingBag as Bag,
  Store,
  MessageCircle as Msg,
  BarChart2,
  Globe as Web,
  LogOut as Out,
  ChevronRight as Chev,
} from 'lucide-react'

const SasiranganMark = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
    <rect width="28" height="28" rx="7" fill="#5C4033"/>
    <circle cx="14" cy="14" r="6" stroke="#D4A017" strokeWidth="1.5" fill="none"/>
    <circle cx="14" cy="14" r="3" fill="#D4A017" opacity="0.85"/>
  </svg>
)

const sellerNav = [
  { path: '/seller',          label: 'Dashboard',     icon: Dash },
  { path: '/seller/products', label: 'Kelola Produk', icon: Pkg },
  { path: '/seller/orders',   label: 'Pesanan Masuk', icon: Bag },
  { path: '/seller/shop',     label: 'Profil Toko',   icon: Store },
  { path: '/seller/chat',     label: 'Chat Pembeli',  icon: Msg },
  { path: '/seller/reports',  label: 'Laporan',       icon: BarChart2 },
]

export function SellerLayout() {
  const location = useLocation()
  const navigate  = useNavigate()
  const { user, logout } = useAuthStore()

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--c-sand-100, #F5F0E6)' }}>

      {/* ── Dark Sidebar ─────────────────────────────────────── */}
      <aside className="w-60 flex flex-col fixed h-full z-30"
        style={{ background: 'var(--c-brown-900, #3F2A1E)' }}>

        {/* Logo */}
        <div className="px-5 py-4 flex items-center gap-2.5 border-b"
          style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
          <SasiranganMark />
          <div>
            <span className="font-display text-base font-semibold text-white leading-none">
              Sasirangan
            </span>
            <span className="block text-[0.6rem] tracking-widest uppercase"
              style={{ color: 'rgba(255,255,255,0.4)', fontFamily: 'var(--font-body, DM Sans)' }}>
              Seller Panel
            </span>
          </div>
        </div>

        {/* User info */}
        <div className="px-4 py-4 border-b"
          style={{ borderColor: 'rgba(255,255,255,0.07)', background: 'rgba(255,255,255,0.04)' }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
              style={{
                background: 'linear-gradient(135deg, #D4A017, #E8C547)',
                color: '#3F2A1E',
              }}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate"
                style={{ fontFamily: 'var(--font-body, DM Sans)' }}>
                {user?.name}
              </p>
              <span className="inline-block text-[0.65rem] font-medium px-2 py-0.5 rounded-full mt-0.5"
                style={{ background: 'rgba(212,160,23,0.2)', color: '#D4A017' }}>
                Pengrajin
              </span>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {sellerNav.map(({ path, label, icon: Icon }) => {
            const active = location.pathname === path
            return (
              <Link key={path} to={path}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150"
                style={{
                  color:      active ? '#3F2A1E'                  : 'rgba(255,255,255,0.55)',
                  background: active ? 'linear-gradient(135deg, #D4A017, #E8C547)' : 'transparent',
                  boxShadow:  active ? '0 4px 14px rgba(212,160,23,0.35)'          : 'none',
                  fontFamily: 'var(--font-body, DM Sans)',
                  fontWeight: active ? 600 : 500,
                }}>
                <Icon size={17} className="flex-shrink-0"/>
                <span>{label}</span>
                {active && <Chev size={14} className="ml-auto"/>}
              </Link>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="px-3 py-4 border-t space-y-0.5"
          style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
          <Link to="/"
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all hover:bg-white/5"
            style={{ color: 'rgba(255,255,255,0.45)', fontFamily: 'var(--font-body, DM Sans)' }}>
            <Web size={17}/> <span>Ke Beranda</span>
          </Link>
          <button onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all hover:bg-red-900/30"
            style={{ color: 'rgba(255,100,100,0.75)', fontFamily: 'var(--font-body, DM Sans)' }}>
            <Out size={17}/> <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* ── Main ─────────────────────────────────────────────── */}
      <main className="ml-60 flex-1 min-w-0">
        {/* Top bar */}
        <div className="border-b px-6 py-3 flex items-center justify-between"
          style={{ background: 'white', borderColor: 'var(--c-sand-200, #EDE7DA)' }}>
          <p className="text-xs uppercase tracking-wider font-semibold"
            style={{ color: 'var(--c-brown-300, #f0d8ca)', fontFamily: 'var(--font-body, DM Sans)' }}>
            Seller Dashboard
          </p>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-400"/>
            <span className="text-xs" style={{ color: 'var(--c-brown-400, #7A5C4A)', fontFamily: 'var(--font-body, DM Sans)' }}>
              Toko Aktif
            </span>
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-6 py-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default SellerLayout