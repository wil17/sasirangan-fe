import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'

export default function ShopListPage() {
  const [shops, setShops] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [city, setCity] = useState('')

  useEffect(() => { fetchShops() }, [search, city])

  const fetchShops = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      if (city) params.append('city', city)
      const res = await api.get(`/shops?${params}`)
      setShops(res.data.data || [])
    } catch { /* silent */ }
    setLoading(false)
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Toko Pengrajin Sasirangan</h1>
        <p className="text-gray-500">Temukan pengrajin sasirangan asli dari Kalimantan Selatan</p>
      </div>

      {/* Search */}
      <div className="flex gap-3 mb-8">
        <div className="flex-1 relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0"/>
          </svg>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari nama toko..."
            className="w-full pl-10 pr-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"/>
        </div>
        <input value={city} onChange={e => setCity(e.target.value)} placeholder="Filter kota..."
          className="w-48 px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"/>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => <div key={i} className="bg-white rounded-xl h-56 animate-pulse"/>)}
        </div>
      ) : shops.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <div className="text-5xl mb-3">🏪</div>
          <p className="text-lg font-medium">Tidak ada toko ditemukan</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {shops.map(shop => (
            <Link key={shop.id} to={`/shops/${shop.slug}`}
              className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-all group">
              <div className="h-36 bg-gradient-to-br from-purple-100 to-pink-100 relative overflow-hidden">
                {shop.banner ? (
                  <img src={shop.banner} alt={shop.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"/>
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-5xl opacity-30">🧵</span>
                  </div>
                )}
                {shop.is_verified && (
                  <span className="absolute top-2 right-2 bg-blue-500 text-white text-xs px-2 py-0.5 rounded-full">✓ Terverifikasi</span>
                )}
                <div className="absolute -bottom-6 left-4">
                  <div className="w-12 h-12 rounded-full border-4 border-white bg-purple-100 flex items-center justify-center text-xl font-bold text-purple-600">
                    {shop.logo ? <img src={shop.logo} className="w-full h-full rounded-full object-cover"/> : shop.name?.[0]?.toUpperCase()}
                  </div>
                </div>
              </div>
              <div className="pt-8 pb-4 px-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-bold text-gray-800">{shop.name}</h3>
                    {shop.tagline && <p className="text-xs text-gray-500">{shop.tagline}</p>}
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${shop.is_open ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'}`}>
                    {shop.is_open ? 'Buka' : 'Tutup'}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mb-3">📍 {shop.city}{shop.province ? `, ${shop.province}` : ''}</p>
                <div className="flex items-center gap-4 text-xs text-gray-500">
                  {shop.rating_avg ? <span>⭐ {shop.rating_avg}</span> : null}
                  <span>🛒 {shop.total_sales || 0} terjual</span>
                  <span>📦 {shop.total_products || 0} produk</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}