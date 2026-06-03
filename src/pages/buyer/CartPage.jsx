import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";

export default function CartPage() {
  const [cart, setCart] = useState([]);
  const [summary, setSummary] = useState({ total_items: 0, total_price: 0 });
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    setLoading(true);
    try {
      const res = await api.get("/buyer/cart");
      setCart(res.data.data || []);
      setSummary(res.data.summary || { total_items: 0, total_price: 0 });
    } catch {
      /* silent */
    }
    setLoading(false);
  };

  const updateQty = async (id, qty) => {
    if (qty < 1) return;
    setUpdating(id);
    try {
      await api.put(`/buyer/cart/${id}`, { quantity: qty });
      fetchCart();
    } catch {
      /* silent */
    }
    setUpdating(null);
  };

  const removeItem = async (id) => {
    try {
      await api.delete(`/buyer/cart/${id}`);
      fetchCart();
    } catch {
      /* silent */
    }
  };

  if (loading)
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-xl h-32 animate-pulse" />
          ))}
        </div>
      </div>
    );

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">
        Keranjang Belanja
      </h1>

      {cart.length === 0 ? (
        <div className="bg-white rounded-xl p-16 text-center shadow-sm">
          <div className="text-6xl mb-4">🛒</div>
          <h2 className="text-xl font-semibold text-gray-700 mb-2">
            Keranjangmu kosong
          </h2>
          <p className="text-gray-500 mb-6">
            Temukan produk sasirangan terbaik di halaman katalog
          </p>
          <Link
            to="/products"
            className="bg-purple-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-purple-700"
          >
            Mulai Belanja
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-3">
            {cart.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-xl p-4 shadow-sm flex gap-4"
              >
                <div className="w-20 h-20 rounded-lg bg-purple-50 flex items-center justify-center overflow-hidden flex-shrink-0">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-3xl">🧵</span>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-800 text-sm leading-tight line-clamp-2 mb-1">
                    {item.name}
                  </h3>
                  {item.variant && (
                    <p className="text-xs text-gray-500 mb-2">
                      Varian: {item.variant}
                    </p>
                  )}
                  <p className="text-purple-600 font-bold text-sm">
                    Rp {item.price?.toLocaleString("id-ID")}
                  </p>
                  {item.stock !== null && item.stock <= 5 && (
                    <p className="text-xs text-orange-500 mt-1">
                      Sisa {item.stock} stok
                    </p>
                  )}
                </div>

                <div className="flex flex-col items-end justify-between">
                  <button
                    onClick={() => removeItem(item.id)}
                    className="text-gray-300 hover:text-red-400"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                  <div>
                    <p className="text-right text-xs text-gray-500 mb-1">
                      Subtotal:{" "}
                      <span className="font-semibold text-gray-800">
                        Rp {item.subtotal?.toLocaleString("id-ID")}
                      </span>
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQty(item.id, item.quantity - 1)}
                        disabled={updating === item.id || item.quantity <= 1}
                        className="w-7 h-7 rounded-full border flex items-center justify-center text-gray-600 hover:bg-gray-100 disabled:opacity-40"
                      >
                        −
                      </button>
                      <span className="w-8 text-center text-sm font-medium">
                        {updating === item.id ? "..." : item.quantity}
                      </span>
                      <button
                        onClick={() => updateQty(item.id, item.quantity + 1)}
                        disabled={
                          updating === item.id ||
                          (item.stock !== null && item.quantity >= item.stock)
                        }
                        className="w-7 h-7 rounded-full border flex items-center justify-center text-gray-600 hover:bg-gray-100 disabled:opacity-40"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl p-5 shadow-sm sticky top-6">
              <h2 className="font-bold text-gray-800 mb-4">Ringkasan</h2>
              <div className="space-y-2 text-sm mb-4">
                <div className="flex justify-between text-gray-600">
                  <span>Total produk ({summary.total_items} item)</span>
                  <span>Rp {summary.total_price?.toLocaleString("id-ID")}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Ongkir</span>
                  <span className="text-gray-400">dihitung saat checkout</span>
                </div>
              </div>
              <div className="border-t pt-3 mb-4">
                <div className="flex justify-between font-bold text-gray-800">
                  <span>Total</span>
                  <span className="text-purple-600">
                    Rp {summary.total_price?.toLocaleString("id-ID")}
                  </span>
                </div>
              </div>
              <button
                onClick={() =>
                  navigate("/buyer/checkout", {
                    state: { cartItems: cart, summary },
                  })
                }
                className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-xl font-medium"
              >
                Lanjut ke Checkout
              </button>
              <Link
                to="/products"
                className="block text-center text-purple-600 text-sm mt-3 hover:underline"
              >
                + Tambah Produk Lagi
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
