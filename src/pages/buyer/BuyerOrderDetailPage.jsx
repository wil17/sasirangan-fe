import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../services/api";

const formatPrice = (price) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(price || 0);

const statusConfig = {
  pending: {
    label: "Menunggu Bayar",
    color: "text-yellow-600",
    bg: "bg-yellow-50",
  },
  processing: {
    label: "Sedang Diproses",
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  shipped: {
    label: "Dalam Pengiriman",
    color: "text-indigo-600",
    bg: "bg-indigo-50",
  },
  completed: {
    label: "Pesanan Selesai",
    color: "text-green-600",
    bg: "bg-green-50",
  },
  cancelled: { label: "Dibatalkan", color: "text-red-600", bg: "bg-red-50" },
};

export default function BuyerOrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    api
      .get(`/buyer/orders/${id}`)
      .then((res) => setOrder(res.data.data))
      .catch(() => navigate("/buyer/orders"))
      .finally(() => setLoading(false));
  }, [id]);

  const handlePayment = async (action) => {
    setPaying(true);
    try {
      await api.post("/payment/simulate", {
        order_code: order.order_code,
        action,
      });
      const res = await api.get(`/buyer/orders/${id}`);
      setOrder(res.data.data);
    } catch (err) {
      alert("Gagal memproses pembayaran.");
    } finally {
      setPaying(false);
    }
  };

  if (loading)
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />
        ))}
      </div>
    );

  if (!order) return null;

  const status = statusConfig[order.status] || {
    label: order.status,
    color: "text-gray-600",
    bg: "bg-gray-50",
  };

  return (
    <div className="max-w-2xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => navigate("/buyer/orders")}
          className="text-gray-400 hover:text-gray-600"
        >
          ← Kembali
        </button>
        <h1 className="text-xl font-bold text-gray-800">Detail Pesanan</h1>
      </div>

      {/* Status Card */}
      <div className={`${status.bg} rounded-xl p-5 mb-5`}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500 mb-1">Status Pesanan</p>
            <p className={`font-bold text-lg ${status.color}`}>
              {status.label}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500 mb-1">Kode Pesanan</p>
            <p className="font-mono font-semibold text-gray-800">
              {order.order_code}
            </p>
          </div>
        </div>

        {/* Payment Buttons */}
        {order.status === "pending" && (
          <div className="flex gap-3 mt-4">
            <button
              onClick={() => handlePayment("pay")}
              disabled={paying}
              className="flex-1 bg-purple-600 text-white py-2.5 rounded-lg font-medium hover:bg-purple-700 transition disabled:opacity-50"
            >
              {paying ? "Memproses..." : "💳 Bayar Sekarang"}
            </button>
            <button
              onClick={() => handlePayment("cancel")}
              disabled={paying}
              className="border border-red-300 text-red-500 py-2.5 px-4 rounded-lg font-medium hover:bg-red-50 transition disabled:opacity-50"
            >
              Batalkan
            </button>
          </div>
        )}
      </div>

      {/* Produk */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden mb-4">
        <div className="px-5 py-3 border-b">
          <p className="font-semibold text-gray-800">🏪 {order.shop?.name}</p>
        </div>
        {order.items?.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-3 px-5 py-4 border-b last:border-0"
          >
            <div className="w-14 h-14 bg-purple-50 rounded-lg flex items-center justify-center shrink-0">
              {item.product_image ? (
                <img
                  src={item.product_image}
                  alt={item.product_name}
                  className="w-full h-full object-cover rounded-lg"
                />
              ) : (
                <span className="text-2xl">🎨</span>
              )}
            </div>
            <div className="flex-1">
              <p className="font-medium text-gray-800 text-sm">
                {item.product_name}
              </p>
              <p className="text-xs text-gray-400">
                {item.variant_label} • {item.quantity}x{" "}
                {formatPrice(item.unit_price)}
              </p>
            </div>
            <p className="font-semibold text-gray-800">
              {formatPrice(item.subtotal)}
            </p>
          </div>
        ))}
      </div>

      {/* Ringkasan Pembayaran */}
      <div className="bg-white rounded-xl border border-gray-100 p-5 mb-4">
        <h3 className="font-semibold text-gray-800 mb-4">
          Ringkasan Pembayaran
        </h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between text-gray-600">
            <span>Subtotal</span>
            <span>{formatPrice(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Ongkos Kirim ({order.shipping_method})</span>
            <span>{formatPrice(order.shipping_cost)}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-green-600">
              <span>Diskon</span>
              <span>-{formatPrice(order.discount)}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-gray-800 pt-2 border-t">
            <span>Total</span>
            <span>{formatPrice(order.total_amount)}</span>
          </div>
        </div>
      </div>

      {/* Alamat Pengiriman */}
      <div className="bg-white rounded-xl border border-gray-100 p-5 mb-4">
        <h3 className="font-semibold text-gray-800 mb-3">
          📍 Alamat Pengiriman
        </h3>
        <p className="font-medium text-gray-700">
          {order.shipping_address?.name}
        </p>
        <p className="text-sm text-gray-500">{order.shipping_address?.phone}</p>
        <p className="text-sm text-gray-500 mt-1">
          {order.shipping_address?.address}, {order.shipping_address?.city},{" "}
          {order.shipping_address?.province} {order.shipping_address?.postal}
        </p>
        {order.tracking_number && (
          <div className="mt-3 pt-3 border-t">
            <p className="text-xs text-gray-500">No. Resi</p>
            <p className="font-mono font-semibold text-gray-800">
              {order.tracking_number}
            </p>
          </div>
        )}
      </div>

      {/* Tracking */}
      {order.tracking?.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="font-semibold text-gray-800 mb-4">
            📦 Tracking Pesanan
          </h3>
          <div className="space-y-4">
            {order.tracking.map((track, i) => (
              <div key={i} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-3 h-3 rounded-full mt-0.5 ${i === 0 ? "bg-purple-600" : "bg-gray-300"}`}
                  />
                  {i < order.tracking.length - 1 && (
                    <div className="w-0.5 flex-1 bg-gray-200 mt-1" />
                  )}
                </div>
                <div className="pb-4">
                  <p className="text-sm font-medium text-gray-800">
                    {track.description}
                  </p>
                  {track.location && (
                    <p className="text-xs text-gray-400">{track.location}</p>
                  )}
                  <p className="text-xs text-gray-400 mt-0.5">
                    {track.created_at}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
