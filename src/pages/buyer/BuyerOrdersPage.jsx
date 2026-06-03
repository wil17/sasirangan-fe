import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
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

export default function BuyerOrdersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const activeStatus = searchParams.get("status") || "";

  const tabs = [
    { value: "", label: "Semua" },
    { value: "pending", label: "Menunggu Bayar" },
    { value: "processing", label: "Diproses" },
    { value: "shipped", label: "Dikirim" },
    { value: "completed", label: "Selesai" },
    { value: "cancelled", label: "Dibatalkan" },
  ];

  useEffect(() => {
    setLoading(true);
    const params = activeStatus ? `?status=${activeStatus}` : "";
    api
      .get(`/buyer/orders${params}`)
      .then((res) => setOrders(res.data.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [activeStatus]);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Pesanan Saya</h1>

      {/* Status Tabs */}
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
              className="bg-gray-100 rounded-xl h-32 animate-pulse"
            />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-xl border p-12 text-center text-gray-400">
          <div className="text-5xl mb-3">📦</div>
          <p className="font-medium">Belum ada pesanan</p>
          <Link
            to="/products"
            className="text-purple-600 text-sm mt-2 inline-block hover:underline"
          >
            Mulai belanja
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const status = statusConfig[order.status] || {
              label: order.status,
              color: "bg-gray-100 text-gray-600",
            };
            return (
              <div
                key={order.id}
                className="bg-white rounded-xl border border-gray-100 overflow-hidden"
              >
                {/* Header */}
                <div className="flex items-center justify-between px-5 py-3 border-b bg-gray-50">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-gray-700">
                      {order.shop?.name || "Toko"}
                    </span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${status.color}`}
                    >
                      {status.label}
                    </span>
                  </div>
                  <span className="text-xs text-gray-400">
                    {order.order_code}
                  </span>
                </div>

                {/* Items */}
                <div className="px-5 py-4">
                  {order.items?.slice(0, 2).map((item) => (
                    <div key={item.id} className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 bg-purple-50 rounded-lg flex items-center justify-center shrink-0">
                        {item.product_image ? (
                          <img
                            src={item.product_image}
                            alt={item.product_name}
                            className="w-full h-full object-cover rounded-lg"
                          />
                        ) : (
                          <span className="text-xl">🎨</span>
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
                      <p className="text-sm font-semibold text-gray-700">
                        {formatPrice(item.subtotal)}
                      </p>
                    </div>
                  ))}
                  {order.items?.length > 2 && (
                    <p className="text-xs text-gray-400">
                      +{order.items.length - 2} produk lainnya
                    </p>
                  )}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between px-5 py-3 border-t bg-gray-50">
                  <div>
                    <span className="text-xs text-gray-500">Total Pesanan</span>
                    <p className="font-bold text-gray-800">
                      {formatPrice(order.total_amount)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {order.status === "pending" && (
                      <Link
                        to={`/buyer/orders/${order.id}`}
                        className="bg-purple-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-purple-700 transition"
                      >
                        Bayar Sekarang
                      </Link>
                    )}
                    <Link
                      to={`/buyer/orders/${order.id}`}
                      className="border border-gray-200 text-gray-600 text-sm px-4 py-2 rounded-lg hover:border-purple-300 transition"
                    >
                      Detail
                    </Link>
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
