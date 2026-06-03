import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import useAuthStore from '../../store/authStore'

export default function RegisterPage() {
  const navigate = useNavigate()
  const { register, isLoading, error } = useAuthStore()
  const [role, setRole] = useState('buyer')
  const [form, setForm] = useState({
    name: '', email: '', password: '', password_confirmation: '',
    phone: '', shop_name: '', shop_address: '',
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    const res = await register({ ...form, role })
    if (res.success) {
      if (res.user.role === 'seller') navigate('/seller')
      else navigate('/buyer')
    }
  }

  const f = (field) => ({
    value: form[field],
    onChange: e => setForm(p => ({ ...p, [field]: e.target.value })),
  })

  const inputStyle = {
    borderColor: '#E8D9C8', background: '#FAF6F0',
    color: '#3F2A1E', fontFamily: 'DM Sans, sans-serif',
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12"
      style={{ background: 'linear-gradient(135deg, #3F2A1E 0%, #5C4033 50%, #9C6644 100%)' }}>

      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-20 -right-20 w-96 h-96 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #D4A017 0%, transparent 70%)' }}/>
      </div>

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex flex-col items-center gap-2">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg"
              style={{ background: 'linear-gradient(135deg, #D4A017, #E8C547)' }}>
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                <circle cx="14" cy="14" r="8" stroke="#3F2A1E" strokeWidth="2" fill="none"/>
                <circle cx="14" cy="14" r="4" fill="#3F2A1E"/>
                <line x1="6" y1="14" x2="22" y2="14" stroke="#3F2A1E" strokeWidth="1.5"/>
                <line x1="14" y1="6" x2="14" y2="22" stroke="#3F2A1E" strokeWidth="1.5"/>
              </svg>
            </div>
            <div>
              <p className="font-display text-2xl font-semibold text-white">Sasirangan</p>
              <p className="text-xs tracking-widest uppercase" style={{ color: 'rgba(255,255,255,0.5)', fontFamily: 'DM Sans, sans-serif' }}>Marketplace</p>
            </div>
          </Link>
        </div>

        {/* Card */}
        <div className="rounded-3xl p-8 shadow-2xl" style={{ background: 'rgba(255,253,250,0.97)' }}>
          <h1 className="font-display text-2xl font-semibold mb-1" style={{ color: '#3F2A1E' }}>Buat Akun</h1>
          <p className="text-sm mb-6" style={{ color: '#9C7B68', fontFamily: 'DM Sans, sans-serif' }}>Bergabung dengan komunitas Sasirangan</p>

          {/* Role selector */}
          <div className="grid grid-cols-2 gap-2 mb-5 p-1 rounded-xl" style={{ background: '#F3EBE0' }}>
            {['buyer', 'seller'].map(r => (
              <button key={r} type="button" onClick={() => setRole(r)}
                className="py-2.5 rounded-lg text-sm font-semibold transition-all"
                style={{
                  background: role === r ? 'linear-gradient(135deg, #9C6644, #7A4A2E)' : 'transparent',
                  color: role === r ? 'white' : '#9C7B68',
                  fontFamily: 'DM Sans, sans-serif',
                  boxShadow: role === r ? '0 2px 8px rgba(156,102,68,0.3)' : 'none',
                }}>
                {r === 'buyer' ? '🛒 Pembeli' : '🏪 Penjual'}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-4 px-4 py-3 rounded-xl text-sm" style={{ background: '#FEE2E2', color: '#DC2626', fontFamily: 'DM Sans, sans-serif' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: '#5C4033', fontFamily: 'DM Sans, sans-serif' }}>Nama Lengkap</label>
              <input type="text" {...f('name')} required placeholder="Nama kamu"
                className="w-full px-4 py-3 rounded-xl border outline-none transition-all text-sm" style={inputStyle}
                onFocus={e => { e.target.style.borderColor = '#9C6644'; e.target.style.boxShadow = '0 0 0 3px rgba(156,102,68,0.12)' }}
                onBlur={e => { e.target.style.borderColor = '#E8D9C8'; e.target.style.boxShadow = 'none' }}/>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: '#5C4033', fontFamily: 'DM Sans, sans-serif' }}>Email</label>
              <input type="email" {...f('email')} required placeholder="nama@email.com"
                className="w-full px-4 py-3 rounded-xl border outline-none transition-all text-sm" style={inputStyle}
                onFocus={e => { e.target.style.borderColor = '#9C6644'; e.target.style.boxShadow = '0 0 0 3px rgba(156,102,68,0.12)' }}
                onBlur={e => { e.target.style.borderColor = '#E8D9C8'; e.target.style.boxShadow = 'none' }}/>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: '#5C4033', fontFamily: 'DM Sans, sans-serif' }}>No. Telepon</label>
              <input type="tel" {...f('phone')} placeholder="08xxxxxxxxxx"
                className="w-full px-4 py-3 rounded-xl border outline-none transition-all text-sm" style={inputStyle}
                onFocus={e => { e.target.style.borderColor = '#9C6644'; e.target.style.boxShadow = '0 0 0 3px rgba(156,102,68,0.12)' }}
                onBlur={e => { e.target.style.borderColor = '#E8D9C8'; e.target.style.boxShadow = 'none' }}/>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: '#5C4033', fontFamily: 'DM Sans, sans-serif' }}>Password</label>
              <input type="password" {...f('password')} required placeholder="Min. 8 karakter"
                className="w-full px-4 py-3 rounded-xl border outline-none transition-all text-sm" style={inputStyle}
                onFocus={e => { e.target.style.borderColor = '#9C6644'; e.target.style.boxShadow = '0 0 0 3px rgba(156,102,68,0.12)' }}
                onBlur={e => { e.target.style.borderColor = '#E8D9C8'; e.target.style.boxShadow = 'none' }}/>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: '#5C4033', fontFamily: 'DM Sans, sans-serif' }}>Konfirmasi Password</label>
              <input type="password" {...f('password_confirmation')} required placeholder="Ulangi password"
                className="w-full px-4 py-3 rounded-xl border outline-none transition-all text-sm" style={inputStyle}
                onFocus={e => { e.target.style.borderColor = '#9C6644'; e.target.style.boxShadow = '0 0 0 3px rgba(156,102,68,0.12)' }}
                onBlur={e => { e.target.style.borderColor = '#E8D9C8'; e.target.style.boxShadow = 'none' }}/>
            </div>

            {role === 'seller' && (
              <>
                <div className="pt-1">
                  <div className="h-px mb-4" style={{ background: 'linear-gradient(90deg, transparent, #D4A017, transparent)' }}/>
                  <p className="text-xs font-semibold tracking-wider uppercase mb-3" style={{ color: '#9C6644', fontFamily: 'DM Sans, sans-serif' }}>Info Toko</p>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: '#5C4033', fontFamily: 'DM Sans, sans-serif' }}>Nama Toko *</label>
                  <input type="text" {...f('shop_name')} required={role === 'seller'} placeholder="Nama toko kamu"
                    className="w-full px-4 py-3 rounded-xl border outline-none transition-all text-sm" style={inputStyle}
                    onFocus={e => { e.target.style.borderColor = '#9C6644'; e.target.style.boxShadow = '0 0 0 3px rgba(156,102,68,0.12)' }}
                    onBlur={e => { e.target.style.borderColor = '#E8D9C8'; e.target.style.boxShadow = 'none' }}/>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: '#5C4033', fontFamily: 'DM Sans, sans-serif' }}>Alamat Toko</label>
                  <textarea {...f('shop_address')} rows={2} placeholder="Alamat lengkap toko"
                    className="w-full px-4 py-3 rounded-xl border outline-none transition-all text-sm resize-none" style={inputStyle}
                    onFocus={e => { e.target.style.borderColor = '#9C6644'; e.target.style.boxShadow = '0 0 0 3px rgba(156,102,68,0.12)' }}
                    onBlur={e => { e.target.style.borderColor = '#E8D9C8'; e.target.style.boxShadow = 'none' }}/>
                </div>
              </>
            )}

            <button type="submit" disabled={isLoading}
              className="w-full py-3.5 rounded-xl font-semibold text-sm transition-all hover:scale-[1.02] disabled:opacity-60 mt-2"
              style={{ background: 'linear-gradient(135deg, #9C6644, #7A4A2E)', color: 'white', fontFamily: 'DM Sans, sans-serif', boxShadow: '0 4px 16px rgba(156,102,68,0.35)' }}>
              {isLoading ? 'Memproses...' : 'Daftar Sekarang'}
            </button>
          </form>

          <p className="text-center text-sm mt-5" style={{ color: '#9C7B68', fontFamily: 'DM Sans, sans-serif' }}>
            Sudah punya akun?{' '}
            <Link to="/login" className="font-semibold hover:underline" style={{ color: '#9C6644' }}>Masuk</Link>
          </p>
        </div>
      </div>
    </div>
  )
}