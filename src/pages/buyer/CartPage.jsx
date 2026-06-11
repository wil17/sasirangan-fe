import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../../services/api'
import { formatRupiah } from '../../utils/helpers'
import { ShoppingBag, Trash2, Plus, Minus, ArrowRight, Tag } from 'lucide-react'

// ── Empty state ───────────────────────────────────────────────────────────
const CartEmpty = () => (
  <div className="flex flex-col items-center justify-center py-20 text-center">
    {/* Ilustrasi */}
    <div className="w-24 h-24 rounded-full flex items-center justify-center mb-6"
      style={{background:'var(--c-brown-100)'}}>
      <ShoppingBag size={40} style={{color:'var(--c-brown-300)'}}/>
    </div>
    <h2 className="font-display text-2xl font-semibold mb-2" style={{color:'var(--c-brown-700)'}}>
      Keranjang Masih Kosong
    </h2>
    <p className="text-sm leading-relaxed mb-8 max-w-xs"
      style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)'}}>
      Temukan kain Sasirangan pilihan dan mulai perjalanan belanjamu bersama pengrajin Banjar.
    </p>
    <Link to="/products" className="btn-primary flex items-center gap-2">
      Jelajahi Katalog <ArrowRight size={16}/>
    </Link>
    <Link to="/products?is_custom_order=1"
      className="mt-3 text-sm flex items-center gap-1.5"
      style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)', textDecoration:'underline', textUnderlineOffset:'3px'}}>
      atau pesan produk custom →
    </Link>
  </div>
)

// ── Cart item card ─────────────────────────────────────────────────────────
const CartItemCard = ({ item, onUpdateQty, onRemove, updating, selected, onSelect }) => {
  const FABRIC_FALLBACK = 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=200&q=70'
  const isUpdating = updating === item.id

  return (
    <div className="flex gap-4 p-4 rounded-2xl transition-all"
      style={{
        background: selected ? 'rgba(92,64,51,0.04)' : 'white',
        border: `1.5px solid ${selected ? 'var(--c-brown-300)' : 'var(--c-sand-200)'}`,
      }}>
      {/* Checkbox */}
      <div className="flex items-start pt-1 flex-shrink-0">
        <button onClick={() => onSelect(item.id)}
          className="w-5 h-5 rounded-md flex items-center justify-center transition-all flex-shrink-0"
          style={{
            background: selected ? 'var(--c-brown-700)' : 'white',
            border: `1.5px solid ${selected ? 'var(--c-brown-700)' : 'var(--c-brown-200)'}`,
          }}>
          {selected && <span style={{color:'white', fontSize:'10px', fontWeight:'bold'}}>✓</span>}
        </button>
      </div>

      {/* Gambar */}
      <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0"
        style={{background:'var(--c-sand-200)'}}>
        <img
          src={item.image || FABRIC_FALLBACK}
          alt={item.name}
          className="w-full h-full object-cover"
          onError={e => { e.target.src = FABRIC_FALLBACK }}
        />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-xs mb-0.5" style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
          {item.shop_name || 'Toko Sasirangan'}
        </p>
        <p className="text-sm font-semibold line-clamp-2 mb-1 leading-snug"
          style={{color:'var(--c-brown-800)', fontFamily:'var(--font-body)'}}>
          {item.name}
        </p>
        {item.variant && (
          <div className="flex items-center gap-1.5 mb-2">
            {item.variant_color_hex && (
              <span className="w-3.5 h-3.5 rounded-full inline-block"
                style={{background: item.variant_color_hex, border:'1px solid rgba(0,0,0,0.1)'}}/>
            )}
            <span className="text-xs" style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)'}}>
              {item.variant}
            </span>
          </div>
        )}
        {item.notes && (
          <p className="text-xs italic mb-2" style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
            "{item.notes}"
          </p>
        )}
        <p className="font-bold text-sm" style={{color:'var(--c-brown-700)', fontFamily:'var(--font-body)'}}>
          {formatRupiah(item.price)}
        </p>
      </div>

      {/* Qty + hapus */}
      <div className="flex flex-col items-end justify-between flex-shrink-0">
        <button onClick={() => onRemove(item.id)}
          className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
          style={{color:'var(--c-brown-300)', border:'none', background:'transparent'}}
          onMouseEnter={e => { e.currentTarget.style.color = '#991B1B'; e.currentTarget.style.background = '#FEF2F2' }}
          onMouseLeave={e => { e.currentTarget.style.color = 'var(--c-brown-300)'; e.currentTarget.style.background = 'transparent' }}>
          <Trash2 size={14}/>
        </button>

        <div className="flex items-center rounded-xl overflow-hidden"
          style={{border:'1.5px solid var(--c-brown-200)'}}>
          <button onClick={() => onUpdateQty(item.id, item.quantity - 1)}
            disabled={isUpdating || item.quantity <= 1}
            className="w-7 h-7 flex items-center justify-center transition-colors disabled:opacity-40"
            style={{background:'transparent', border:'none', color:'var(--c-brown-500)', cursor:'pointer'}}
            onMouseEnter={e => { e.currentTarget.style.background = 'var(--c-sand-200)' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent' }}>
            <Minus size={12}/>
          </button>
          <span className="w-8 text-center text-sm font-bold"
            style={{color:'var(--c-brown-800)', fontFamily:'var(--font-body)'}}>
            {isUpdating ? '...' : item.quantity}
          </span>
          <button onClick={() => onUpdateQty(item.id, item.quantity + 1)}
            disabled={isUpdating || (item.stock && item.quantity >= item.stock)}
            className="w-7 h-7 flex items-center justify-center transition-colors disabled:opacity-40"
            style={{background:'transparent', border:'none', color:'var(--c-brown-500)', cursor:'pointer'}}
            onMouseEnter={e => { e.currentTarget.style.background = 'var(--c-sand-200)' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent' }}>
            <Plus size={12}/>
          </button>
        </div>

        <p className="text-sm font-bold" style={{color:'var(--c-brown-700)', fontFamily:'var(--font-body)'}}>
          {formatRupiah(item.subtotal || item.price * item.quantity)}
        </p>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════════════════
export default function CartPage() {
  const [cart,     setCart]     = useState([])
  const [summary,  setSummary]  = useState({ total_items: 0, total_price: 0 })
  const [loading,  setLoading]  = useState(true)
  const [updating, setUpdating] = useState(null)
  const [selected, setSelected] = useState([])
  const navigate = useNavigate()

  useEffect(() => { fetchCart() }, [])

  const fetchCart = async () => {
    setLoading(true)
    try {
      const res = await api.get('/buyer/cart')
      const items = res.data.data || []
      setCart(items)
      setSummary(res.data.summary || {})
      setSelected(items.map(i => i.id))   // pilih semua by default
    } catch { /* silent */ }
    setLoading(false)
  }

  const updateQty = async (id, qty) => {
    if (qty < 1) return
    setUpdating(id)
    try {
      await api.put(`/buyer/cart/${id}`, { quantity: qty })
      fetchCart()
    } catch { /* silent */ }
    setUpdating(null)
  }

  const removeItem = async (id) => {
    try {
      await api.delete(`/buyer/cart/${id}`)
      fetchCart()
    } catch { /* silent */ }
  }

  const toggleSelect = (id) =>
    setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id])

  const toggleAll = () =>
    setSelected(selected.length === cart.length ? [] : cart.map(i => i.id))

  const selectedItems   = cart.filter(i => selected.includes(i.id))
  const selectedTotal   = selectedItems.reduce((s, i) => s + (i.subtotal || i.price * i.quantity), 0)

  if (loading) return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-3">
      <div className="skeleton h-8 w-40 rounded"/>
      {[1,2,3].map(i => <div key={i} className="skeleton h-28 rounded-2xl"/>)}
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-semibold" style={{color:'var(--c-brown-800)'}}>
          Keranjang Belanja
        </h1>
        {cart.length > 0 && (
          <p className="text-sm" style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)'}}>
            {cart.length} produk
          </p>
        )}
      </div>

      {cart.length === 0 ? (
        <CartEmpty/>
      ) : (
        <div className="flex flex-col md:flex-row gap-5">

          {/* Items */}
          <div className="flex-1 space-y-3">
            {/* Select all bar */}
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl"
              style={{background:'white', border:'1.5px solid var(--c-sand-200)'}}>
              <button onClick={toggleAll}
                className="w-5 h-5 rounded-md flex items-center justify-center transition-all"
                style={{
                  background: selected.length === cart.length ? 'var(--c-brown-700)' : 'white',
                  border: `1.5px solid ${selected.length === cart.length ? 'var(--c-brown-700)' : 'var(--c-brown-200)'}`,
                }}>
                {selected.length === cart.length && (
                  <span style={{color:'white', fontSize:'10px', fontWeight:'bold'}}>✓</span>
                )}
              </button>
              <span className="text-sm" style={{color:'var(--c-brown-600)', fontFamily:'var(--font-body)'}}>
                Pilih semua ({cart.length} produk)
              </span>
              {selected.length > 0 && selected.length < cart.length && (
                <span className="text-xs ml-auto" style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)'}}>
                  {selected.length} dipilih
                </span>
              )}
            </div>

            {cart.map(item => (
              <CartItemCard
                key={item.id}
                item={item}
                onUpdateQty={updateQty}
                onRemove={removeItem}
                updating={updating}
                selected={selected.includes(item.id)}
                onSelect={toggleSelect}
              />
            ))}
          </div>

          {/* Summary sticky */}
          <div className="md:w-72 flex-shrink-0">
            <div className="rounded-2xl p-5 sticky top-24"
              style={{background:'white', boxShadow:'var(--shadow-warm)', border:'1px solid var(--c-sand-200)'}}>
              <h3 className="font-semibold mb-4" style={{color:'var(--c-brown-800)', fontFamily:'var(--font-body)'}}>
                Ringkasan Pesanan
              </h3>

              <div className="space-y-2.5 text-sm mb-4">
                <div className="flex justify-between">
                  <span style={{color:'var(--c-brown-500)', fontFamily:'var(--font-body)'}}>
                    Produk dipilih
                  </span>
                  <span style={{color:'var(--c-brown-700)', fontFamily:'var(--font-body)', fontWeight:600}}>
                    {selected.length} item
                  </span>
                </div>
                <div className="flex justify-between">
                  <span style={{color:'var(--c-brown-500)', fontFamily:'var(--font-body)'}}>Subtotal</span>
                  <span style={{color:'var(--c-brown-700)', fontFamily:'var(--font-body)', fontWeight:600}}>
                    {formatRupiah(selectedTotal)}
                  </span>
                </div>
                <div className="flex justify-between text-xs"
                  style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
                  <span>Ongkir</span>
                  <span>Dihitung saat checkout</span>
                </div>
              </div>

              {/* Divider */}
              <div className="h-px mb-4" style={{background:'var(--c-sand-200)'}}/>

              <div className="flex justify-between mb-5">
                <span className="font-bold" style={{color:'var(--c-brown-800)', fontFamily:'var(--font-body)'}}>
                  Total Sementara
                </span>
                <span className="font-bold text-lg" style={{color:'var(--c-brown-700)', fontFamily:'var(--font-display)'}}>
                  {formatRupiah(selectedTotal)}
                </span>
              </div>

              <button
                onClick={() => navigate('/buyer/checkout', { state: { cartItemIds: selected } })}
                disabled={selected.length === 0}
                className="btn-gold w-full justify-center disabled:opacity-40 disabled:cursor-not-allowed">
                Checkout ({selected.length}) <ArrowRight size={15}/>
              </button>

              <Link to="/products"
                className="mt-3 flex items-center justify-center gap-1.5 text-sm"
                style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)'}}>
                Lanjut Belanja →
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}