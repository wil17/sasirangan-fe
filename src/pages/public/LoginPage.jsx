import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import useAuthStore from '../../store/authStore'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login, isLoading, error } = useAuthStore()
  const [form, setForm] = useState({ email: '', password: '' })

  const handleSubmit = async (e) => {
    e.preventDefault()
    const res = await login(form.email, form.password)
    if (res.success) {
      if (res.user.role === 'seller') navigate('/seller')
      else if (res.user.role === 'buyer') navigate('/buyer')
      else navigate('/')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12"
      style={{ background: 'linear-gradient(135deg, #3F2A1E 0%, #5C4033 50%, #9C6644 100%)' }}>

      {/* Decorative circles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-20 -right-20 w-96 h-96 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #D4A017 0%, transparent 70%)' }}/>
        <div className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #9C6644 0%, transparent 70%)' }}/>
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
        <div className="rounded-3xl p-8 shadow-2xl" style={{ background: 'rgba(255,253,250,0.97)', backdropFilter: 'blur(20px)' }}>
          <h1 className="font-display text-2xl font-semibold mb-1" style={{ color: '#3F2A1E' }}>Selamat Datang</h1>
          <p className="text-sm mb-6" style={{ color: '#9C7B68', fontFamily: 'DM Sans, sans-serif' }}>Masuk ke akun Sasirangan kamu</p>

          {error && (
            <div className="mb-4 px-4 py-3 rounded-xl text-sm" style={{ background: '#FEE2E2', color: '#DC2626', fontFamily: 'DM Sans, sans-serif' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: '#5C4033', fontFamily: 'DM Sans, sans-serif' }}>Email</label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                required
                placeholder="nama@email.com"
                className="w-full px-4 py-3 rounded-xl border outline-none transition-all text-sm"
                style={{ borderColor: '#E8D9C8', background: '#FAF6F0', color: '#3F2A1E', fontFamily: 'DM Sans, sans-serif' }}
                onFocus={e => { e.target.style.borderColor = '#9C6644'; e.target.style.boxShadow = '0 0 0 3px rgba(156,102,68,0.12)' }}
                onBlur={e => { e.target.style.borderColor = '#E8D9C8'; e.target.style.boxShadow = 'none' }}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: '#5C4033', fontFamily: 'DM Sans, sans-serif' }}>Password</label>
              <input
                type="password"
                value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                required
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl border outline-none transition-all text-sm"
                style={{ borderColor: '#E8D9C8', background: '#FAF6F0', color: '#3F2A1E', fontFamily: 'DM Sans, sans-serif' }}
                onFocus={e => { e.target.style.borderColor = '#9C6644'; e.target.style.boxShadow = '0 0 0 3px rgba(156,102,68,0.12)' }}
                onBlur={e => { e.target.style.borderColor = '#E8D9C8'; e.target.style.boxShadow = 'none' }}
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-xl font-semibold text-sm transition-all hover:scale-[1.02] disabled:opacity-60"
              style={{ background: 'linear-gradient(135deg, #9C6644, #7A4A2E)', color: 'white', fontFamily: 'DM Sans, sans-serif', boxShadow: '0 4px 16px rgba(156,102,68,0.35)' }}>
              {isLoading ? 'Memproses...' : 'Masuk'}
            </button>
          </form>

          <p className="text-center text-sm mt-6" style={{ color: '#9C7B68', fontFamily: 'DM Sans, sans-serif' }}>
            Belum punya akun?{' '}
            <Link to="/register" className="font-semibold hover:underline" style={{ color: '#9C6644' }}>
              Daftar sekarang
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}