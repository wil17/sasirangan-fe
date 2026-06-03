import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

export default function WishlistPage() {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWishlist();
  }, []);

  const fetchWishlist = async () => {
    setLoading(true);
    try {
      const res = await api.get("/buyer/wishlist");
      setWishlist(res.data.data || []);
    } catch {
      /* silent */
    }
    setLoading(false);
  };

  const remove = async (id) => {
    try {
      await api.delete(`/buyer/wishlist/${id}`);
      setWishlist((w) => w.filter((i) => i.id !== id));
    } catch {
      /* silent */
    }
  };

  if (loading)
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white rounded-xl h-56 animate-pulse" />
        ))}
      </div>
    );

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Wishlist Saya</h1>

      {wishlist.length === 0 ? (
        <div className="bg-white rounded-xl p-16 text-center">
          <div className="text-5xl mb-4">❤️</div>
          <h2 className="text-xl font-semibold text-gray-700 mb-2">
            Wishlist masih kosong
          </h2>
          <p className="text-gray-500 mb-6">
            Simpan produk favorit kamu di sini
          </p>
          <Link
            to="/products"
            className="bg-purple-600 text-white px-6 py-2.5 rounded-lg font-medium"
          >
            Jelajahi Produk
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {wishlist.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-shadow group"
            >
              <div className="relative h-44 bg-purple-50">
                {item.product?.images?.[0]?.image_url ? (
                  <img
                    src={item.product.images[0].image_url}
                    alt={item.product?.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-4xl">
                    🧵
                  </div>
                )}
                <button
                  onClick={() => remove(item.id)}
                  className="absolute top-2 right-2 w-8 h-8 bg-white rounded-full flex items-center justify-center text-red-400 hover:text-red-600 shadow opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  ✕
                </button>
              </div>
              <div className="p-3">
                <h3 className="text-sm font-medium text-gray-800 line-clamp-2 mb-1">
                  {item.product?.name}
                </h3>
                <p className="text-purple-600 font-bold text-sm mb-2">
                  Rp {item.product?.base_price?.toLocaleString("id-ID")}
                </p>
                <Link
                  to={`/products/${item.product?.slug}`}
                  className="block w-full text-center border border-purple-200 text-purple-600 hover:bg-purple-50 rounded-lg py-1.5 text-xs font-medium"
                >
                  Lihat Produk
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
