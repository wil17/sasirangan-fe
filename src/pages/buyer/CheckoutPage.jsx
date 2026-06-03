import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../services/api";

const SHIPPING_OPTIONS = [
  { code: "JNE REG", label: "JNE Reguler", cost: 15000, eta: "2-3 hari" },
  { code: "JNE OKE", label: "JNE OKE", cost: 10000, eta: "3-5 hari" },
  {
    code: "SICEPAT REG",
    label: "SiCepat Reguler",
    cost: 12000,
    eta: "2-3 hari",
  },
  { code: "J&T EXP", label: "J&T Express", cost: 13000, eta: "2-3 hari" },
];

export default function CheckoutPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { cartItems = [], summary = {} } = location.state || {};

  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [selectedShipping, setSelectedShipping] = useState(SHIPPING_OPTIONS[0]);
  const [buyerNotes, setBuyerNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    label: "Rumah",
    recipient_name: "",
    phone: "",
    address: "",
    city: "",
    province: "",
    postal_code: "",
    is_primary: false,
  });

  useEffect(() => {
    if (!cartItems.length) {
      navigate("/buyer/cart");
      return;
    }
    fetchAddresses();
  }, []);

  const fetchAddresses = async () => {
    setLoading(true);
    try {
      const res = await api.get("/buyer/addresses");
      const list = res.data.data || [];
      setAddresses(list);
      const primary = list.find((a) => a.is_primary) || list[0];
      if (primary) setSelectedAddress(primary);
    } catch {
      /* silent */
    }
    setLoading(false);
  };

  const handleAddAddress = async () => {
    try {
      await api.post("/buyer/addresses", newAddress);
      setShowAddForm(false);
      fetchAddresses();
    } catch (e) {
      alert(e.response?.data?.message || "Gagal menambah alamat");
    }
  };

  const handleCheckout = async () => {
    if (!selectedAddress) {
      setError("Pilih alamat pengiriman terlebih dahulu");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const res = await api.post("/buyer/checkout", {
        address_id: selectedAddress.id,
        shipping_method: selectedShipping.code,
        shipping_cost: selectedShipping.cost,
        payment_method: "midtrans",
        buyer_notes: buyerNotes,
        cart_item_ids: cartItems.map((i) => i.id),
      });
      const order = res.data.data || res.data;
      navigate(`/buyer/orders/${order.id}`, { state: { justOrdered: true } });
    } catch (e) {
      setError(
        e.response?.data?.message || "Gagal membuat pesanan. Coba lagi.",
      );
    }
    setSubmitting(false);
  };

  const subtotal =
    summary.total_price || cartItems.reduce((s, i) => s + i.subtotal, 0);
  const total = subtotal + selectedShipping.cost;

  if (loading)
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2 space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-xl h-32 animate-pulse" />
            ))}
          </div>
          <div className="bg-white rounded-xl h-64 animate-pulse" />
        </div>
      </div>
    );

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Checkout</h1>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          {/* Alamat */}
          <div className="bg-white rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-gray-800">Alamat Pengiriman</h2>
              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="text-purple-600 text-sm hover:underline"
              >
                + Tambah Alamat
              </button>
            </div>

            {showAddForm && (
              <div className="border rounded-lg p-4 mb-4 bg-purple-50 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-gray-600 mb-1 block">
                      Label
                    </label>
                    <input
                      value={newAddress.label}
                      onChange={(e) =>
                        setNewAddress((p) => ({ ...p, label: e.target.value }))
                      }
                      className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-600 mb-1 block">
                      Nama Penerima
                    </label>
                    <input
                      value={newAddress.recipient_name}
                      onChange={(e) =>
                        setNewAddress((p) => ({
                          ...p,
                          recipient_name: e.target.value,
                        }))
                      }
                      className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-gray-600 mb-1 block">
                    No. Telepon
                  </label>
                  <input
                    value={newAddress.phone}
                    onChange={(e) =>
                      setNewAddress((p) => ({ ...p, phone: e.target.value }))
                    }
                    className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-600 mb-1 block">
                    Alamat Lengkap
                  </label>
                  <textarea
                    value={newAddress.address}
                    onChange={(e) =>
                      setNewAddress((p) => ({ ...p, address: e.target.value }))
                    }
                    rows={2}
                    className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs text-gray-600 mb-1 block">
                      Kota
                    </label>
                    <input
                      value={newAddress.city}
                      onChange={(e) =>
                        setNewAddress((p) => ({ ...p, city: e.target.value }))
                      }
                      className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-600 mb-1 block">
                      Provinsi
                    </label>
                    <input
                      value={newAddress.province}
                      onChange={(e) =>
                        setNewAddress((p) => ({
                          ...p,
                          province: e.target.value,
                        }))
                      }
                      className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-600 mb-1 block">
                      Kode Pos
                    </label>
                    <input
                      value={newAddress.postal_code}
                      onChange={(e) =>
                        setNewAddress((p) => ({
                          ...p,
                          postal_code: e.target.value,
                        }))
                      }
                      className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleAddAddress}
                    className="bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-medium"
                  >
                    Simpan
                  </button>
                  <button
                    onClick={() => setShowAddForm(false)}
                    className="border px-4 py-2 rounded-lg text-sm"
                  >
                    Batal
                  </button>
                </div>
              </div>
            )}

            {addresses.length === 0 ? (
              <p className="text-gray-500 text-sm text-center py-4">
                Belum ada alamat. Tambah alamat terlebih dahulu.
              </p>
            ) : (
              <div className="space-y-3">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    onClick={() => setSelectedAddress(addr)}
                    className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${selectedAddress?.id === addr.id ? "border-purple-500 bg-purple-50" : "border-gray-100 hover:border-gray-300"}`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-sm text-gray-800">
                            {addr.recipient_name}
                          </span>
                          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                            {addr.label}
                          </span>
                          {addr.is_primary && (
                            <span className="text-xs bg-purple-100 text-purple-600 px-2 py-0.5 rounded">
                              Utama
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600">{addr.phone}</p>
                        <p className="text-sm text-gray-600">
                          {addr.address}, {addr.city}, {addr.province}{" "}
                          {addr.postal_code}
                        </p>
                      </div>
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-1 ${selectedAddress?.id === addr.id ? "border-purple-500" : "border-gray-300"}`}
                      >
                        {selectedAddress?.id === addr.id && (
                          <div className="w-2.5 h-2.5 rounded-full bg-purple-500" />
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pengiriman */}
          <div className="bg-white rounded-xl p-5 shadow-sm">
            <h2 className="font-bold text-gray-800 mb-4">Metode Pengiriman</h2>
            <div className="space-y-2">
              {SHIPPING_OPTIONS.map((opt) => (
                <div
                  key={opt.code}
                  onClick={() => setSelectedShipping(opt)}
                  className={`border-2 rounded-lg p-3 cursor-pointer flex items-center justify-between ${selectedShipping.code === opt.code ? "border-purple-500 bg-purple-50" : "border-gray-100 hover:border-gray-300"}`}
                >
                  <div>
                    <p className="font-medium text-sm text-gray-800">
                      {opt.label}
                    </p>
                    <p className="text-xs text-gray-500">Estimasi {opt.eta}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-sm text-gray-800">
                      Rp {opt.cost.toLocaleString("id-ID")}
                    </span>
                    <div
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${selectedShipping.code === opt.code ? "border-purple-500" : "border-gray-300"}`}
                    >
                      {selectedShipping.code === opt.code && (
                        <div className="w-2 h-2 rounded-full bg-purple-500" />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Produk */}
          <div className="bg-white rounded-xl p-5 shadow-sm">
            <h2 className="font-bold text-gray-800 mb-4">
              Produk ({cartItems.length} item)
            </h2>
            <div className="space-y-3">
              {cartItems.map((item) => (
                <div key={item.id} className="flex gap-3">
                  <div className="w-12 h-12 rounded-lg bg-purple-50 flex items-center justify-center overflow-hidden flex-shrink-0 text-xl">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      "🧵"
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-800 line-clamp-1">
                      {item.name}
                    </p>
                    {item.variant && (
                      <p className="text-xs text-gray-500">{item.variant}</p>
                    )}
                    <p className="text-xs text-gray-500">
                      {item.quantity} × Rp {item.price?.toLocaleString("id-ID")}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-gray-800">
                    Rp {item.subtotal?.toLocaleString("id-ID")}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-3 border-t">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Catatan untuk Penjual
              </label>
              <textarea
                value={buyerNotes}
                onChange={(e) => setBuyerNotes(e.target.value)}
                rows={2}
                placeholder="Pesan khusus untuk seller..."
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl p-5 shadow-sm sticky top-6">
            <h2 className="font-bold text-gray-800 mb-4">
              Ringkasan Pembayaran
            </h2>
            <div className="space-y-2 text-sm mb-4">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>Rp {subtotal.toLocaleString("id-ID")}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Ongkir ({selectedShipping.label})</span>
                <span>Rp {selectedShipping.cost.toLocaleString("id-ID")}</span>
              </div>
            </div>
            <div className="border-t pt-3 mb-5">
              <div className="flex justify-between font-bold text-gray-800">
                <span>Total</span>
                <span className="text-purple-600 text-lg">
                  Rp {total.toLocaleString("id-ID")}
                </span>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-3 mb-4 text-xs text-gray-600">
              <p className="font-medium mb-1">💳 Pembayaran via Midtrans</p>
              <p>Transfer bank, kartu kredit, e-wallet tersedia</p>
            </div>

            <button
              onClick={handleCheckout}
              disabled={submitting || !selectedAddress}
              className="w-full bg-purple-600 hover:bg-purple-700 disabled:opacity-60 text-white py-3 rounded-xl font-medium"
            >
              {submitting ? "Memproses..." : "Bayar Sekarang"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
