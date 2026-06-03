import { useState, useEffect } from "react";
import api from "../../services/api";

export default function SellerShopPage() {
  const [shop, setShop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    tagline: "",
    description: "",
    story: "",
    whatsapp: "",
    instagram: "",
    facebook: "",
    address: "",
    city: "",
    province: "",
    postal_code: "",
    is_open: true,
  });

  useEffect(() => {
    fetchShop();
  }, []);

  const fetchShop = async () => {
    setLoading(true);
    try {
      const res = await api.get("/seller/shop");
      const s = res.data.data || res.data;
      setShop(s);
      setForm({
        tagline: s.tagline || "",
        description: s.description || "",
        story: s.story || "",
        whatsapp: s.whatsapp || "",
        instagram: s.instagram || "",
        facebook: s.facebook || "",
        address: s.address || "",
        city: s.city || "",
        province: s.province || "",
        postal_code: s.postal_code || "",
        is_open: s.is_open ?? true,
      });
    } catch {
      /* silent */
    }
    setLoading(false);
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");
    setSuccess(false);
    try {
      await api.put("/seller/shop", form);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
      fetchShop();
    } catch (e) {
      setError(e.response?.data?.message || "Gagal menyimpan perubahan");
    }
    setSaving(false);
  };

  const f = (field) => ({
    value: form[field],
    onChange: (e) => setForm((p) => ({ ...p, [field]: e.target.value })),
  });

  if (loading)
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-white rounded-xl h-32 animate-pulse" />
        ))}
      </div>
    );

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Profil Toko</h1>
        <p className="text-sm text-gray-500 mt-1">Kelola informasi toko kamu</p>
      </div>

      {/* Shop Header Info */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-500 rounded-xl p-6 mb-6 text-white">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-3xl font-bold">
            {shop?.name?.[0]?.toUpperCase() || "🏪"}
          </div>
          <div>
            <h2 className="font-bold text-xl">{shop?.name}</h2>
            <p className="text-white/80 text-sm">{shop?.slug}</p>
            <div className="flex items-center gap-3 mt-1 text-xs text-white/70">
              <span>⭐ {shop?.rating_avg || "0"}</span>
              <span>🛒 {shop?.total_sales || 0} penjualan</span>
              <span>📦 {shop?.total_products || 0} produk</span>
            </div>
          </div>
          <div className="ml-auto">
            <label className="flex items-center gap-2 cursor-pointer">
              <span className="text-sm font-medium">
                {form.is_open ? "Buka" : "Tutup"}
              </span>
              <div
                onClick={() => setForm((p) => ({ ...p, is_open: !p.is_open }))}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${form.is_open ? "bg-green-400" : "bg-white/30"}`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${form.is_open ? "translate-x-6" : "translate-x-1"}`}
                />
              </div>
            </label>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-3 rounded-lg mb-4">
          ✓ Profil toko berhasil diperbarui!
        </div>
      )}

      <div className="space-y-5">
        {/* Tagline */}
        <div className="bg-white rounded-xl p-5 border border-gray-100">
          <h3 className="font-semibold text-gray-800 mb-4 text-sm">
            Identitas Toko
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tagline
              </label>
              <input
                {...f("tagline")}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="Kain Sasirangan Asli Banjarmasin"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Deskripsi Toko
              </label>
              <textarea
                {...f("description")}
                rows={3}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="Ceritakan tentang toko kamu..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cerita Toko{" "}
                <span className="text-gray-400 font-normal">
                  (storytelling)
                </span>
              </label>
              <textarea
                {...f("story")}
                rows={4}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="Cerita inspiratif di balik toko ini, sejarah, nilai, dan tradisi..."
              />
            </div>
          </div>
        </div>

        {/* Lokasi */}
        <div className="bg-white rounded-xl p-5 border border-gray-100">
          <h3 className="font-semibold text-gray-800 mb-4 text-sm">
            Lokasi Toko
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Alamat
              </label>
              <input
                {...f("address")}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="Jl. A. Yani No. 1"
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Kota
                </label>
                <input
                  {...f("city")}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Banjarmasin"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Provinsi
                </label>
                <input
                  {...f("province")}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Kalimantan Selatan"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Kode Pos
                </label>
                <input
                  {...f("postal_code")}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="70111"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Sosial Media */}
        <div className="bg-white rounded-xl p-5 border border-gray-100">
          <h3 className="font-semibold text-gray-800 mb-4 text-sm">
            Kontak & Sosial Media
          </h3>
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="text-green-500 text-xl">📱</span>
              <div className="flex-1">
                <label className="block text-xs text-gray-500 mb-1">
                  WhatsApp
                </label>
                <input
                  {...f("whatsapp")}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="08123456789"
                />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-pink-500 text-xl">📸</span>
              <div className="flex-1">
                <label className="block text-xs text-gray-500 mb-1">
                  Instagram
                </label>
                <input
                  {...f("instagram")}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="@nama_toko"
                />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-blue-500 text-xl">📘</span>
              <div className="flex-1">
                <label className="block text-xs text-gray-500 mb-1">
                  Facebook
                </label>
                <input
                  {...f("facebook")}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="nama.toko"
                />
              </div>
            </div>
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full bg-purple-600 hover:bg-purple-700 disabled:opacity-60 text-white rounded-xl py-3 font-medium"
        >
          {saving ? "Menyimpan..." : "Simpan Perubahan"}
        </button>
      </div>
    </div>
  );
}
