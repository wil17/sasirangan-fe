import { useState, useEffect } from 'react'
import api from '../../services/api'
import { Store, MapPin, Phone, Save, CheckCircle, AlertCircle, Scissors } from 'lucide-react'

// ── Reusable form field ───────────────────────────────────────────────────
const Field = ({ label, hint, children }) => (
  <div>
    <label className="block text-xs font-bold tracking-widest uppercase mb-1.5"
      style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)'}}>
      {label}
    </label>
    {children}
    {hint && (
      <p className="text-xs mt-1" style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
        {hint}
      </p>
    )}
  </div>
)

const inputStyle = {
  width:'100%', border:'1.5px solid var(--c-brown-200)', borderRadius:'14px',
  padding:'0.625rem 0.875rem', fontSize:'0.875rem', background:'white',
  color:'var(--c-brown-800)', fontFamily:'var(--font-body)', outline:'none',
  transition:'border-color 0.2s',
}

const SectionCard = ({ icon: Icon, title, children }) => (
  <div className="rounded-2xl overflow-hidden"
    style={{background:'white', boxShadow:'var(--shadow-warm)', border:'1px solid var(--c-sand-200)'}}>
    <div className="flex items-center gap-3 px-6 py-4"
      style={{borderBottom:'1px solid var(--c-sand-200)'}}>
      <div className="w-8 h-8 rounded-xl flex items-center justify-center"
        style={{background:'var(--c-brown-100)'}}>
        <Icon size={16} style={{color:'var(--c-brown-600)'}}/>
      </div>
      <h3 className="font-semibold text-sm" style={{color:'var(--c-brown-800)', fontFamily:'var(--font-body)'}}>
        {title}
      </h3>
    </div>
    <div className="px-6 py-5">
      {children}
    </div>
  </div>
)

// ══════════════════════════════════════════════════════════════════════════
export default function SellerShopPage() {
  const [shop,    setShop]    = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving,  setSaving]  = useState(false)
  const [success, setSuccess] = useState(false)
  const [error,   setError]   = useState('')
  const [form,    setForm]    = useState({
    tagline:'', description:'', story:'',
    whatsapp:'', instagram:'', facebook:'',
    address:'', city:'', province:'', postal_code:'',
    is_open: true,
  })

  useEffect(() => { fetchShop() }, [])

  const fetchShop = async () => {
    setLoading(true)
    try {
      const res = await api.get('/seller/shop')
      const s   = res.data.data || res.data
      setShop(s)
      setForm({
        tagline:     s.tagline     || '',
        description: s.description || '',
        story:       s.story       || '',
        whatsapp:    s.whatsapp    || '',
        instagram:   s.instagram   || '',
        facebook:    s.facebook    || '',
        address:     s.address     || '',
        city:        s.city        || '',
        province:    s.province    || '',
        postal_code: s.postal_code || '',
        is_open:     s.is_open ?? true,
      })
    } catch { /* silent */ }
    setLoading(false)
  }

  const handleSave = async () => {
    setSaving(true)
    setError('')
    setSuccess(false)
    try {
      await api.put('/seller/shop', form)
      setSuccess(true)
      fetchShop()
      setTimeout(() => setSuccess(false), 3500)
    } catch (e) {
      setError(e.response?.data?.message || 'Gagal menyimpan perubahan.')
    }
    setSaving(false)
  }

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }))

  if (loading) return (
    <div className="space-y-4 max-w-2xl">
      {[1,2,3].map(i => <div key={i} className="skeleton rounded-2xl h-40"/>)}
    </div>
  )

  return (
    <div className="max-w-2xl space-y-5">

      {/* ── Header + Shop banner ────────────────────────────────── */}
      <div className="rounded-2xl overflow-hidden"
        style={{
          background:'linear-gradient(135deg, var(--c-brown-800) 0%, var(--c-brown-900) 100%)',
          boxShadow:'var(--shadow-warm-lg)',
        }}>
        <div className="absolute inset-0 batik-bg opacity-20 pointer-events-none rounded-2xl"/>
        <div className="relative p-6">
          <div className="flex items-start gap-4">
            {/* Logo placeholder */}
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0"
              style={{background:'rgba(255,255,255,0.1)', border:'2px solid rgba(255,255,255,0.15)'}}>
              {shop?.logo
                ? <img src={shop.logo} alt="" className="w-full h-full object-cover rounded-2xl"/>
                : '🏪'
              }
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display text-xl font-semibold text-white">{shop?.name}</h2>
                {shop?.is_verified && (
                  <span className="badge badge-green text-xs">✓ Terverifikasi</span>
                )}
              </div>
              {shop?.tagline && (
                <p className="text-sm mt-0.5" style={{color:'rgba(255,255,255,0.65)', fontFamily:'var(--font-body)'}}>
                  {shop.tagline}
                </p>
              )}
              <div className="flex items-center gap-1.5 mt-2">
                <div className="w-2 h-2 rounded-full" style={{background: form.is_open ? '#10B981' : '#9CA3AF'}}/>
                <span className="text-xs" style={{color:'rgba(255,255,255,0.55)', fontFamily:'var(--font-body)'}}>
                  {form.is_open ? 'Toko Buka' : 'Toko Tutup'}
                </span>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="flex gap-5 mt-5 pt-5"
            style={{borderTop:'1px solid rgba(255,255,255,0.12)'}}>
            {[
              { val: shop?.total_products || 0, label:'Produk' },
              { val: shop?.total_sales    || 0, label:'Terjual' },
              { val: shop?.rating_avg ? `${parseFloat(shop.rating_avg).toFixed(1)}★` : '—', label:'Rating' },
            ].map(s => (
              <div key={s.label}>
                <p className="font-display text-xl font-semibold" style={{color:'var(--c-gold-300)'}}>
                  {s.val}
                </p>
                <p className="text-xs" style={{color:'rgba(255,255,255,0.45)', fontFamily:'var(--font-body)'}}>
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Alert */}
      {success && (
        <div className="flex items-center gap-3 px-5 py-3.5 rounded-xl text-sm"
          style={{background:'#ECFDF5', border:'1px solid #A7F3D0', color:'#065F46', fontFamily:'var(--font-body)'}}>
          <CheckCircle size={16}/>
          Profil toko berhasil diperbarui!
        </div>
      )}
      {error && (
        <div className="flex items-center gap-3 px-5 py-3.5 rounded-xl text-sm"
          style={{background:'#FEF2F2', border:'1px solid #FECACA', color:'#991B1B', fontFamily:'var(--font-body)'}}>
          <AlertCircle size={16}/>
          {error}
        </div>
      )}

      {/* ── Status Toko ──────────────────────────────────────────── */}
      <SectionCard icon={Store} title="Status & Visibilitas Toko">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold" style={{color:'var(--c-brown-800)', fontFamily:'var(--font-body)'}}>
              {form.is_open ? 'Toko Sedang Buka' : 'Toko Sedang Tutup'}
            </p>
            <p className="text-xs mt-0.5" style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)'}}>
              {form.is_open ? 'Pembeli dapat melihat dan memesan produkmu' : 'Produkmu disembunyikan sementara'}
            </p>
          </div>
          {/* Toggle */}
          <button onClick={() => set('is_open', !form.is_open)}
            className="relative w-12 h-6 rounded-full transition-all flex-shrink-0"
            style={{
              background: form.is_open ? 'var(--c-brown-700)' : 'var(--c-brown-200)',
              border:'none', cursor:'pointer',
            }}>
            <div className="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all"
              style={{left: form.is_open ? 'calc(100% - 22px)' : '2px'}}/>
          </button>
        </div>
      </SectionCard>

      {/* ── Informasi Dasar ──────────────────────────────────────── */}
      <SectionCard icon={Store} title="Informasi Dasar">
        <div className="space-y-4">
          <Field label="Tagline Toko" hint="Kalimat singkat yang mendeskripsikan keunikan tokomu (max 80 karakter)">
            <input value={form.tagline} onChange={e => set('tagline', e.target.value)}
              maxLength={80}
              placeholder="Contoh: Kain Sasirangan Asli Banjarmasin, Pewarna Alam"
              style={inputStyle}
              onFocus={e  => { e.target.style.borderColor = 'var(--c-brown-500)' }}
              onBlur={e   => { e.target.style.borderColor = 'var(--c-brown-200)' }}/>
          </Field>

          <Field label="Deskripsi Toko" hint="Ceritakan apa yang ditawarkan tokomu kepada pembeli">
            <textarea value={form.description} onChange={e => set('description', e.target.value)}
              rows={3}
              placeholder="Kami menjual kain sasirangan berkualitas tinggi dengan motif tradisional Banjar..."
              style={{...inputStyle, resize:'vertical', lineHeight:'1.6'}}
              onFocus={e => { e.target.style.borderColor = 'var(--c-brown-500)' }}
              onBlur={e  => { e.target.style.borderColor = 'var(--c-brown-200)' }}/>
          </Field>

          {/* ★ Kisah Toko — storytelling ★ */}
          <Field label="Kisah Toko" hint="Cerita mendalam tentang sejarah, pengrajin, dan nilai tokomu. Pembeli lebih percaya pada toko dengan kisah yang autentik.">
            <div className="relative">
              <textarea value={form.story} onChange={e => set('story', e.target.value)}
                rows={5}
                placeholder={"Berdiri sejak 2008, toko kami mewarisi teknik celup tradisional dari nenek moyang Banjar...\n\nSetiap kain kami buat dengan pewarna alam dan hati yang tulus. Motif-motif kami terinspirasi dari kekayaan flora dan fauna Kalimantan..."}
                style={{...inputStyle, resize:'vertical', lineHeight:'1.7', paddingBottom:'2.5rem'}}
                onFocus={e => { e.target.style.borderColor = 'var(--c-brown-500)' }}
                onBlur={e  => { e.target.style.borderColor = 'var(--c-brown-200)' }}/>
              <div className="absolute bottom-3 left-4 flex items-center gap-1.5">
                <Scissors size={12} style={{color:'var(--c-brown-300)'}}/>
                <span className="text-xs" style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
                  Toko dengan kisah autentik mendapat 3× lebih banyak kepercayaan pembeli
                </span>
              </div>
            </div>
          </Field>
        </div>
      </SectionCard>

      {/* ── Alamat ──────────────────────────────────────────────── */}
      <SectionCard icon={MapPin} title="Alamat Toko">
        <div className="space-y-4">
          <Field label="Alamat Lengkap">
            <textarea value={form.address} onChange={e => set('address', e.target.value)}
              rows={2} placeholder="Jl. Sudirman No. 10, Gang Karet..."
              style={{...inputStyle, resize:'vertical', lineHeight:'1.6'}}
              onFocus={e => { e.target.style.borderColor = 'var(--c-brown-500)' }}
              onBlur={e  => { e.target.style.borderColor = 'var(--c-brown-200)' }}/>
          </Field>
          <div className="grid grid-cols-3 gap-3">
            <Field label="Kota">
              <input value={form.city} onChange={e => set('city', e.target.value)}
                placeholder="Banjarmasin" style={inputStyle}
                onFocus={e => { e.target.style.borderColor = 'var(--c-brown-500)' }}
                onBlur={e  => { e.target.style.borderColor = 'var(--c-brown-200)' }}/>
            </Field>
            <Field label="Provinsi">
              <input value={form.province} onChange={e => set('province', e.target.value)}
                placeholder="Kalimantan Selatan" style={inputStyle}
                onFocus={e => { e.target.style.borderColor = 'var(--c-brown-500)' }}
                onBlur={e  => { e.target.style.borderColor = 'var(--c-brown-200)' }}/>
            </Field>
            <Field label="Kode Pos">
              <input value={form.postal_code} onChange={e => set('postal_code', e.target.value)}
                placeholder="70249" style={inputStyle}
                onFocus={e => { e.target.style.borderColor = 'var(--c-brown-500)' }}
                onBlur={e  => { e.target.style.borderColor = 'var(--c-brown-200)' }}/>
            </Field>
          </div>
        </div>
      </SectionCard>

      {/* ── Kontak & Sosmed ──────────────────────────────────────── */}
      <SectionCard icon={Phone} title="Kontak & Media Sosial">
        <div className="space-y-4">
          <Field label="WhatsApp" hint="Tampil sebagai tombol 'Chat via WhatsApp' di halaman produk — sangat penting untuk custom order">
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5">
                <svg viewBox="0 0 24 24" fill="#25D366">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
                </svg>
              </div>
              <input value={form.whatsapp} onChange={e => set('whatsapp', e.target.value)}
                placeholder="0812xxxxxxxx"
                style={{...inputStyle, paddingLeft:'2.5rem'}}
                onFocus={e => { e.target.style.borderColor = '#25D366' }}
                onBlur={e  => { e.target.style.borderColor = 'var(--c-brown-200)' }}/>
            </div>
          </Field>

          <div className="grid grid-cols-2 gap-4">
<div className="relative">
  <svg className="absolute left-4 top-1/2 -translate-y-1/2" width="14" height="14" viewBox="0 0 24 24" fill="#E1306C">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
  </svg>
  <input value={form.instagram} onChange={e => set('instagram', e.target.value)}
    placeholder="@nama_toko"
    style={{...inputStyle, paddingLeft:'2.5rem'}}
    onFocus={e => { e.target.style.borderColor = '#E1306C' }}
    onBlur={e  => { e.target.style.borderColor = 'var(--c-brown-200)' }}/>
</div>
            <div className="relative">
  <svg className="absolute left-4 top-1/2 -translate-y-1/2" width="14" height="14" viewBox="0 0 24 24" fill="#1877F2">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
  </svg>
  <input value={form.facebook} onChange={e => set('facebook', e.target.value)}
    placeholder="nama.toko"
    style={{...inputStyle, paddingLeft:'2.5rem'}}
    onFocus={e => { e.target.style.borderColor = '#1877F2' }}
    onBlur={e  => { e.target.style.borderColor = 'var(--c-brown-200)' }}/>
</div>
          </div>
        </div>
      </SectionCard>

      {/* ── Save button ─────────────────────────────────────────── */}
      <div className="flex gap-3 pb-8">
        <button onClick={fetchShop}
          className="btn-outline"
          style={{padding:'0.75rem 1.5rem'}}>
          Reset
        </button>
        <button onClick={handleSave} disabled={saving}
          className="btn-primary flex items-center gap-2 flex-1 justify-center"
          style={{opacity: saving ? 0.7 : 1}}>
          <Save size={16}/>
          {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
        </button>
      </div>
    </div>
  )
}