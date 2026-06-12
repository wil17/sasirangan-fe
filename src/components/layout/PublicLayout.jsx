import { useState, useEffect } from "react";
import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import useAuthStore from "../../store/authStore";
import {
  Search,
  ShoppingBag,
  Heart,
  User,
  Menu,
  X,
  ChevronDown,
  MapPin,
  Phone,
  AtSign,
} from "lucide-react";

// ── Sasirangan motif SVG inline ───────────────────────────────────────────
const SasiranganLogo = () => (
  <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
    <rect width="32" height="32" rx="8" fill="#5C4033" />
    <circle
      cx="16"
      cy="16"
      r="8"
      stroke="#D4A017"
      strokeWidth="1.5"
      fill="none"
    />
    <circle cx="16" cy="16" r="4" fill="#D4A017" opacity="0.8" />
    <line
      x1="8"
      y1="16"
      x2="24"
      y2="16"
      stroke="#D4A017"
      strokeWidth="1"
      opacity="0.5"
    />
    <line
      x1="16"
      y1="8"
      x2="16"
      y2="24"
      stroke="#D4A017"
      strokeWidth="1"
      opacity="0.5"
    />
  </svg>
);

export default function PublicLayout() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [userMenu, setUserMenu] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location]);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const navLinks = [
    { to: "/products", label: "Katalog" },
    { to: "/shops", label: "Pengrajin" },
    { to: "/search", label: "Cari" },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: "var(--c-sand-100)" }}
    >
      {/* ── Announcement bar ─────────────────────────────────────── */}
      <div className="trust-strip text-xs py-2 px-4 text-center hidden md:block">
        <span className="font-semibold tracking-wide">
          🧵 Sasirangan Asli Banjar &nbsp;·&nbsp; 🌿 Pewarna Alam &nbsp;·&nbsp;
          🏅 Produk UMKM Terverifikasi &nbsp;·&nbsp; 🚚 Pengiriman ke Seluruh
          Indonesia
        </span>
      </div>

      {/* ── Navbar ───────────────────────────────────────────────── */}
      <header
        className="sticky top-0 z-50 transition-all duration-300"
        style={{
          background: scrolled ? "rgba(255,253,250,0.97)" : "white",
          backdropFilter: scrolled ? "blur(12px)" : "none",
          boxShadow: scrolled
            ? "0 2px 20px rgba(92,64,51,0.10)"
            : "0 1px 0 rgba(92,64,51,0.08)",
        }}
      >
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center gap-6">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 flex-shrink-0">
            <SasiranganLogo />
            <div>
              <span
                className="font-display text-lg font-semibold leading-none"
                style={{ color: "var(--c-brown-800)" }}
              >
                Sasirangan
              </span>
              <span
                className="block text-[0.6rem] font-body tracking-widest uppercase"
                style={{ color: "var(--c-brown-300)" }}
              >
                Marketplace
              </span>
            </div>
          </Link>

          {/* Nav links — desktop */}
          <nav className="hidden md:flex items-center gap-1 ml-4">
            {navLinks.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="px-4 py-2 rounded-xl text-sm font-medium transition-all duration-150"
                style={{
                  color: isActive(l.to)
                    ? "var(--c-brown-700)"
                    : "var(--c-brown-500)",
                  background: isActive(l.to)
                    ? "var(--c-sand-200)"
                    : "transparent",
                  fontFamily: "var(--font-body)",
                }}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          {/* Search bar */}
          <div className="hidden md:flex flex-1 max-w-sm mx-auto relative">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2"
              style={{ color: "var(--c-brown-300)" }}
            />
            <input
              placeholder="Cari motif kembang, sasirangan..."
              className="input pl-10 py-2 text-sm h-10"
              onKeyDown={(e) =>
                e.key === "Enter" && navigate(`/search?q=${e.target.value}`)
              }
              style={{
                background: "var(--c-sand-100)",
                borderColor: "var(--c-brown-200)",
              }}
            />
          </div>

          {/* Right actions */}
          <div className="ml-auto flex items-center gap-2">
            {isAuthenticated() ? (
              <>
                {user?.role === "buyer" && (
                  <>
                    <Link
                      to="/buyer/wishlist"
                      className="btn-ghost p-2 rounded-xl relative"
                    >
                      <Heart
                        size={20}
                        style={{ color: "var(--c-brown-500)" }}
                      />
                    </Link>
                    <Link
                      to="/buyer/cart"
                      className="btn-ghost p-2 rounded-xl relative"
                    >
                      <ShoppingBag
                        size={20}
                        style={{ color: "var(--c-brown-500)" }}
                      />
                    </Link>
                  </>
                )}
                {user?.role === "seller" && (
                  <Link
                    to="/seller"
                    className="btn-outline text-xs px-4 py-2 hidden md:flex"
                  >
                    Dashboard Seller
                  </Link>
                )}
                {/* User menu */}
                <div className="relative">
                  <button
                    onClick={() => setUserMenu((v) => !v)}
                    className="flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-full border transition-all"
                    style={{
                      borderColor: "var(--c-brown-200)",
                      background: "var(--c-sand-100)",
                    }}
                  >
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold"
                      style={{ background: "var(--c-brown-700)" }}
                    >
                      {user?.name?.[0]?.toUpperCase()}
                    </div>
                    <span
                      className="text-sm font-medium hidden md:block"
                      style={{ color: "var(--c-brown-700)" }}
                    >
                      {user?.name?.split(" ")[0]}
                    </span>
                    <ChevronDown
                      size={14}
                      style={{ color: "var(--c-brown-400)" }}
                    />
                  </button>
                  {userMenu && (
                    <div
                      className="absolute right-0 top-full mt-2 w-48 bg-white rounded-2xl shadow-warm-lg py-2 z-50 anim-scale-in"
                      style={{ border: "1px solid var(--c-sand-200)" }}
                    >
                      <Link
                        to={user?.role === "buyer" ? "/buyer" : "/seller"}
                        onClick={() => setUserMenu(false)}
                        className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-sand-100 transition"
                        style={{
                          color: "var(--c-brown-700)",
                          fontFamily: "var(--font-body)",
                        }}
                      >
                        <User size={15} /> Dashboard
                      </Link>
                      <div className="my-1.5 divider-gold" />
                      <button
                        onClick={handleLogout}
                        className="w-full text-left flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-red-50 text-red-600 transition"
                        style={{ fontFamily: "var(--font-body)" }}
                      >
                        Keluar
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="btn-ghost text-sm px-4 py-2 hidden md:flex"
                >
                  Masuk
                </Link>
                <Link
                  to="/register"
                  className="btn-primary text-sm px-5 py-2.5"
                >
                  Daftar
                </Link>
              </div>
            )}
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="md:hidden p-2 rounded-xl"
              style={{ color: "var(--c-brown-700)" }}
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div
            className="md:hidden border-t px-4 py-4 space-y-1 bg-white anim-fade-up"
            style={{ borderColor: "var(--c-sand-200)" }}
          >
            {navLinks.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="block px-4 py-3 rounded-xl text-sm font-medium"
                style={{
                  color: "var(--c-brown-700)",
                  fontFamily: "var(--font-body)",
                }}
              >
                {l.label}
              </Link>
            ))}
            <div className="pt-2 flex gap-2">
              <Link
                to="/login"
                className="btn-outline flex-1 text-center text-sm py-2.5"
              >
                Masuk
              </Link>
              <Link
                to="/register"
                className="btn-primary flex-1 text-center text-sm py-2.5"
              >
                Daftar
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* ── Main Content ─────────────────────────────────────────── */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* ── Footer ───────────────────────────────────────────────── */}
      <footer style={{ background: "var(--c-brown-900)" }}>
        {/* Gold divider */}
        <div className="divider-gold" />
        <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <SasiranganLogo />
              <span className="font-display text-white text-lg">
                Sasirangan
              </span>
            </div>
            <p
              className="text-sm leading-relaxed mb-4"
              style={{
                color: "rgba(255,255,255,0.55)",
                fontFamily: "var(--font-body)",
              }}
            >
              Marketplace resmi kain Sasirangan UMKM Kalimantan Selatan. Warisan
              budaya Banjar untuk dunia.
            </p>
            <div className="flex gap-3">
              {[AtSign, Phone].map((Icon, i) => (
                <button
                  key={i}
                  className="w-9 h-9 rounded-full flex items-center justify-center transition-all hover:scale-110"
                  style={{ background: "rgba(255,255,255,0.1)" }}
                >
                  <Icon size={16} color="rgba(255,255,255,0.7)" />
                </button>
              ))}
            </div>
          </div>

          {[
            {
              title: "Belanja",
              links: [
                "Katalog Produk",
                "Toko Pengrajin",
                "Koleksi Pilihan",
                "Motif Sasirangan",
              ],
            },
            {
              title: "Jual",
              links: [
                "Daftar Jadi Seller",
                "Panduan Seller",
                "Kelola Toko",
                "FAQ Seller",
              ],
            },
            {
              title: "Tentang",
              links: [
                "Tentang Kami",
                "Blog Budaya",
                "Kontak",
                "Kebijakan Privasi",
              ],
            },
          ].map((col) => (
            <div key={col.title}>
              <h4
                className="font-body text-xs font-700 tracking-widest uppercase mb-4"
                style={{
                  color: "var(--c-gold-400)",
                  fontFamily: "var(--font-body)",
                  fontWeight: 700,
                  fontSize: "0.7rem",
                  letterSpacing: "0.1em",
                }}
              >
                {col.title}
              </h4>
              <ul className="space-y-2.5">
                {col.links.map((l) => (
                  <li key={l}>
                    <Link
                      to="#"
                      className="text-sm transition-colors duration-150 hover:text-white"
                      style={{
                        color: "rgba(255,255,255,0.5)",
                        fontFamily: "var(--font-body)",
                      }}
                    >
                      {l}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div
          className="border-t px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-2"
          style={{ borderColor: "rgba(255,255,255,0.08)" }}
        >
          <p
            className="text-xs"
            style={{
              color: "rgba(255,255,255,0.35)",
              fontFamily: "var(--font-body)",
            }}
          >
            © 2024 Sasirangan Marketplace · Banjarmasin, Kalimantan Selatan
          </p>
          <p
            className="text-xs flex items-center gap-1"
            style={{
              color: "rgba(255,255,255,0.3)",
              fontFamily: "var(--font-body)",
            }}
          >
            <MapPin size={11} /> Made with ❤️ for UMKM Banjar
          </p>
        </div>
      </footer>
    </div>
  );
}
