import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../../services/api";

const formatPrice = (price) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(price || 0);

const statusConfig = {
  pending: { label: "Menunggu Bayar", color: "bg-yellow-100 text-yellow-700" },
  processing: { label: "Diproses", color: "bg-blue-100 text-blue-700" },
  shipped: { label: "Dikirim", color: "bg-indigo-100 text-indigo-700" },
  completed: { label: "Selesai", color: "bg-green-100 text-green-700" },
  cancelled: { label: "Dibatalkan", color: "bg-red-100 text-red-700" },
};

const nextStatus = {
  processing: { value: "shipped", label: "Tandai Dikirim" },
  shipped: { value: "completed", label: "Tandai Selesai" },
};

export default function SellerOrdersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [trackingNumber, setTrackingNumber] = useState("");
  const activeStatus = searchParams.get("status") || "";

  const tabs = [
    { value: "", label: "Semua" },
    { value: "pending", label: "Menunggu" },
    { value: "processing", label: "Diproses" },
    { value: "shipped", label: "Dikirim" },
    { value: "completed", label: "Selesai" },
    { value: "cancelled", label: "Dibatalkan" },
  ];

  useEffect(() => {
    fetchOrders();
  }, [activeStatus]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = activeStatus ? `?status=${activeStatus}` : "";
      const res = await api.get(`/seller/orders${params}`);
      setOrders(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (orderId, status, extra = {}) => {
    setUpdating(orderId);
    try {
      await api.put(`/seller/orders/${orderId}/status`, { status, ...extra });
      await fetchOrders();
      setSelectedOrder(null);
      setTrackingNumber("");
    } catch (err) {
      alert("Gagal update status.");
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Kelola Pesanan</h1>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() =>
              setSearchParams(tab.value ? { status: tab.value } : {})
            }
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition ${
              activeStatus === tab.value
                ? "bg-purple-600 text-white"
                : "bg-white border border-gray-200 text-gray-600 hover:border-purple-300"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="h-32 bg-gray-100 rounded-xl animate-pulse"
            />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-xl border p-12 text-center text-gray-400">
          <div className="text-5xl mb-3">📦</div>
          <p>Belum ada pesanan masuk</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const status = statusConfig[order.status] || {
              label: order.status,
              color: "bg-gray-100 text-gray-600",
            };
            const next = nextStatus[order.status];

            return (
              <div
                key={order.id}
                className="bg-white rounded-xl border border-gray-100 overflow-hidden"
              >
                <div className="flex items-center justify-between px-5 py-3 border-b bg-gray-50">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm text-gray-700">
                      {order.order_code}
                    </span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${status.color}`}
                    >
                      {status.label}
                    </span>
                  </div>
                  <span className="text-xs text-gray-400">
                    {order.created_at}
                  </span>
                </div>

                <div className="px-5 py-4">
                  {order.items?.slice(0, 2).map((item) => (
                    <div key={item.id} className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center shrink-0">
                        {item.product_image ? (
                          <img
                            src={item.product_image}
                            alt=""
                            className="w-full h-full object-cover rounded-lg"
                          />
                        ) : (
                          <span>🎨</span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800 truncate">
                          {item.product_name}
                        </p>
                        <p className="text-xs text-gray-400">
                          {item.variant_label} • {item.quantity}x
                        </p>
                      </div>
                      <p className="text-sm text-gray-700">
                        {formatPrice(item.subtotal)}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between px-5 py-3 border-t bg-gray-50">
                  <p className="font-bold text-gray-800">
                    {formatPrice(order.total_amount)}
                  </p>

                  <div className="flex gap-2">
                    {/* Processing → Shipped butuh no resi */}
                    {order.status === "processing" &&
                      (selectedOrder === order.id ? (
                        <div className="flex gap-2 items-center">
                          <input
                            type="text"
                            value={trackingNumber}
                            onChange={(e) => setTrackingNumber(e.target.value)}
                            placeholder="No. resi pengiriman"
                            className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-purple-500"
                          />
                          <button
                            onClick={() =>
                              handleUpdateStatus(order.id, "shipped", {
                                tracking_number: trackingNumber,
                                description: `Paket dikirim via ${order.shipping_method}`,
                              })
                            }
                            disabled={updating === order.id || !trackingNumber}
                            className="bg-indigo-600 text-white text-sm px-3 py-1.5 rounded-lg disabled:opacity-50"
                          >
                            {updating === order.id ? "..." : "Konfirmasi"}
                          </button>
                          <button
                            onClick={() => setSelectedOrder(null)}
                            className="text-gray-400 text-sm"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setSelectedOrder(order.id)}
                          className="bg-indigo-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-indigo-700"
                        >
                          Tandai Dikirim
                        </button>
                      ))}

                    {/* Shipped → Completed */}
                    {order.status === "shipped" && (
                      <button
                        onClick={() =>
                          handleUpdateStatus(order.id, "completed", {
                            description: "Pesanan telah diterima pembeli.",
                          })
                        }
                        disabled={updating === order.id}
                        className="bg-green-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
                      >
                        {updating === order.id ? "..." : "Tandai Selesai"}
                      </button>
                    )}

                    {/* Cancel */}
                    {["pending", "processing"].includes(order.status) && (
                      <button
                        onClick={() =>
                          handleUpdateStatus(order.id, "cancelled", {
                            description: "Dibatalkan oleh seller.",
                          })
                        }
                        disabled={updating === order.id}
                        className="border border-red-200 text-red-500 text-sm px-4 py-2 rounded-lg hover:bg-red-50 disabled:opacity-50"
                      >
                        Batalkan
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
