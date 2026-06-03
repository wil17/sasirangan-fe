import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import api from "../../services/api";

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get("q") || "";
  const type = searchParams.get("type") || "all";

  const [results, setResults] = useState({ products: [], shops: [] });
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState(q);

  useEffect(() => {
    if (q) fetchResults();
  }, [q, type]);

  const fetchResults = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/search?q=${q}&type=${type}`);
      setResults(res.data.data || { products: [], shops: [] });
    } catch {
      /* silent */
    }
    setLoading(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) setSearchParams({ q: query, type });
  };

  const totalResults =
    (results.products?.length || 0) + (results.shops?.length || 0);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Search bar */}
      <form onSubmit={handleSearch} className="mb-8">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <svg
              className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0"
              />
            </svg>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari produk, motif, atau toko..."
              className="w-full pl-12 pr-4 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white shadow-sm"
            />
          </div>
          <button
            type="submit"
            className="bg-purple-600 hover:bg-purple-700 text-white px-6 rounded-xl font-medium text-sm"
          >
            Cari
          </button>
        </div>
      </form>

      {q && (
        <>
          {/* Filter tabs */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
              {[
                ["all", "Semua"],
                ["product", "Produk"],
                ["shop", "Toko"],
              ].map(([val, label]) => (
                <button
                  key={val}
                  onClick={() => setSearchParams({ q, type: val })}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${type === val ? "bg-white text-purple-600 shadow-sm" : "text-gray-600"}`}
                >
                  {label}
                </button>
              ))}
            </div>
            {!loading && (
              <p className="text-sm text-gray-500">
                {totalResults} hasil untuk "
                <span className="font-medium text-gray-800">{q}</span>"
              </p>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div
                  key={i}
                  className="bg-white rounded-xl h-48 animate-pulse"
                />
              ))}
            </div>
          ) : totalResults === 0 ? (
            <div className="text-center py-16">
              <div className="text-5xl mb-4">🔍</div>
              <h2 className="text-xl font-semibold text-gray-700 mb-2">
                Tidak ada hasil
              </h2>
              <p className="text-gray-500">Coba kata kunci yang berbeda</p>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Produk */}
              {(type === "all" || type === "product") &&
                results.products?.length > 0 && (
                  <div>
                    {type === "all" && (
                      <h2 className="font-bold text-gray-800 mb-4">
                        Produk ({results.products.length})
                      </h2>
                    )}
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {results.products.map((p) => (
                        <Link
                          key={p.id}
                          to={`/products/${p.slug}`}
                          className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-gray-100"
                        >
                          <div className="h-40 bg-purple-50 flex items-center justify-center overflow-hidden">
                            {p.images?.[0]?.image_url ? (
                              <img
                                src={p.images[0].image_url}
                                alt={p.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="text-4xl">🧵</span>
                            )}
                          </div>
                          <div className="p-3">
                            <h3 className="text-sm font-medium text-gray-800 line-clamp-2 mb-1">
                              {p.name}
                            </h3>
                            <p className="text-purple-600 font-bold text-sm">
                              Rp {p.base_price?.toLocaleString("id-ID")}
                            </p>
                            {p.shop && (
                              <p className="text-xs text-gray-400 mt-1">
                                🏪 {p.shop.name}
                              </p>
                            )}
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

              {/* Toko */}
              {(type === "all" || type === "shop") &&
                results.shops?.length > 0 && (
                  <div>
                    {type === "all" && (
                      <h2 className="font-bold text-gray-800 mb-4">
                        Toko ({results.shops.length})
                      </h2>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {results.shops.map((shop) => (
                        <Link
                          key={shop.id}
                          to={`/shops/${shop.slug}`}
                          className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow border border-gray-100 flex items-center gap-4"
                        >
                          <div className="w-14 h-14 rounded-full bg-purple-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                            {shop.logo ? (
                              <img
                                src={shop.logo}
                                alt={shop.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="text-xl font-bold text-purple-600">
                                {shop.name?.[0]?.toUpperCase()}
                              </span>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5">
                              <h3 className="font-semibold text-gray-800 text-sm truncate">
                                {shop.name}
                              </h3>
                              {shop.is_verified && (
                                <span className="text-blue-500 text-xs">✓</span>
                              )}
                            </div>
                            <p className="text-xs text-gray-500 truncate">
                              {shop.tagline}
                            </p>
                            <div className="flex items-center gap-3 text-xs text-gray-400 mt-1">
                              {shop.rating_avg && (
                                <span>⭐ {shop.rating_avg}</span>
                              )}
                              <span>📍 {shop.city}</span>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
            </div>
          )}
        </>
      )}

      {!q && (
        <div className="text-center py-16 text-gray-400">
          <div className="text-5xl mb-4">🔍</div>
          <p className="text-lg font-medium">
            Cari produk sasirangan favoritmu
          </p>
          <p className="text-sm mt-1">
            Ketik nama motif, jenis kain, atau nama toko
          </p>
        </div>
      )}
    </div>
  );
}
