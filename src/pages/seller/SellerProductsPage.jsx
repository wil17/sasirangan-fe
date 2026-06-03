import { useState, useEffect } from "react";
import api from "../../services/api";

const MOTIF_CATEGORIES = [
  "kembang",
  "geometris",
  "banjar_classic",
  "naga_balimbur",
  "hiris_pudak",
  "tampuk_manggis",
  "daun_jeruju",
  "awan_berarak",
  "iris_pudak",
  "custom",
];
const PRODUCT_TYPES = [
  "kain_mentah",
  "baju",
  "baju_couple",
  "sarung",
  "mukena",
  "tas",
  "selendang",
  "kerudung",
  "aksesoris",
  "lainnya",
];

const emptyForm = {
  name: "",
  description: "",
  product_story: "",
  category_id: "",
  motif: "",
  motif_category: "",
  product_type: "kain_mentah",
  base_price: "",
  weight: "",
  min_order: 1,
  is_custom_order: false,
  status: "active",
  variants: [
    { color: "", color_hex: "#8E44AD", size: "", price: "", stock: "" },
  ],
};

export default function SellerProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [deleteId, setDeleteId] = useState(null);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState(null);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [page]);

  const fetchProducts = async () => {
    setLoading(true);
    console.log("fetchProducts called, token:", localStorage.getItem("token"));
    try {
      const res = await api.get(`/seller/products?page=${page}`);
      console.log("response:", res.data);
      setProducts(res.data.data);
      setMeta(res.data.meta);
    } catch (e) {
      console.error(
        "fetchProducts error:",
        e.response?.status,
        e.response?.data,
      );
    }
    setLoading(false);
  };

  const fetchCategories = async () => {
    try {
      const res = await api.get("/categories");
      setCategories(res.data.data || res.data);
    } catch {
      /* silent */
    }
  };

  const openCreate = () => {
    setEditId(null);
    setForm(emptyForm);
    setError("");
    setShowModal(true);
  };

  const openEdit = (p) => {
    setEditId(p.id);
    setForm({
      name: p.name,
      description: p.description || "",
      product_story: p.product_story || "",
      category_id: p.category?.id || "",
      motif: p.motif || "",
      motif_category: p.motif_category || "",
      product_type: p.product_type || "kain_mentah",
      base_price: p.base_price,
      weight: p.weight || "",
      min_order: p.min_order || 1,
      is_custom_order: p.is_custom_order || false,
      status: p.status || "active",
      variants: p.variants?.length
        ? p.variants.map((v) => ({
            color: v.color || "",
            color_hex: v.color_hex || "#8E44AD",
            size: v.size || "",
            price: v.price,
            stock: v.stock,
          }))
        : [{ color: "", color_hex: "#8E44AD", size: "", price: "", stock: "" }],
    });
    setError("");
    setShowModal(true);
  };

  const handleSave = async () => {
    setError("");
    setSaving(true);
    try {
      if (editId) {
        await api.put(`/seller/products/${editId}`, form);
      } else {
        await api.post("/seller/products", form);
      }
      setShowModal(false);
      fetchProducts();
    } catch (e) {
      const msg = e.response?.data?.message || "Gagal menyimpan produk";
      const errors = e.response?.data?.errors;
      if (errors) {
        setError(Object.values(errors).flat().join(", "));
      } else {
        setError(msg);
      }
    }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/seller/products/${id}`);
      setDeleteId(null);
      fetchProducts();
    } catch {
      /* silent */
    }
  };

  const setVariant = (i, field, val) => {
    setForm((f) => {
      const v = [...f.variants];
      v[i] = { ...v[i], [field]: val };
      return { ...f, variants: v };
    });
  };

  const addVariant = () =>
    setForm((f) => ({
      ...f,
      variants: [
        ...f.variants,
        { color: "", color_hex: "#8E44AD", size: "", price: "", stock: "" },
      ],
    }));

  const removeVariant = (i) =>
    setForm((f) => ({
      ...f,
      variants: f.variants.filter((_, idx) => idx !== i),
    }));

  const statusBadge = (s) => {
    const map = {
      active: "bg-green-100 text-green-700",
      inactive: "bg-gray-100 text-gray-600",
      draft: "bg-yellow-100 text-yellow-700",
    };
    return (
      <span
        className={`text-xs px-2 py-0.5 rounded-full font-medium ${map[s] || "bg-gray-100 text-gray-600"}`}
      >
        {s}
      </span>
    );
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Kelola Produk</h1>
          <p className="text-sm text-gray-500 mt-1">
            {meta?.total || 0} produk terdaftar
          </p>
        </div>
        <button
          onClick={openCreate}
          className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2"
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
              d="M12 4v16m8-8H4"
            />
          </svg>
          Tambah Produk
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-white rounded-xl h-48 animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white rounded-xl p-16 text-center">
          <div className="text-5xl mb-4">📦</div>
          <p className="text-gray-500 mb-4">
            Belum ada produk. Mulai tambah produk pertamamu!
          </p>
          <button
            onClick={openCreate}
            className="bg-purple-600 text-white px-6 py-2 rounded-lg text-sm font-medium"
          >
            Tambah Produk
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
              >
                <div className="h-40 bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center relative">
                  {p.images?.[0]?.image_url ? (
                    <img
                      src={p.images[0].image_url}
                      alt={p.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-4xl">🧵</span>
                  )}
                  <div className="absolute top-2 right-2">
                    {statusBadge(p.status)}
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-800 text-sm leading-tight line-clamp-2 mb-1">
                    {p.name}
                  </h3>
                  <p className="text-purple-600 font-bold text-sm mb-2">
                    Rp {p.base_price?.toLocaleString("id-ID")}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
                    <span>{p.category?.name}</span>
                    <span>·</span>
                    <span>{p.variants?.length || 0} varian</span>
                    {p.rating_avg && (
                      <>
                        <span>·</span>
                        <span>⭐ {p.rating_avg}</span>
                      </>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => openEdit(p)}
                      className="flex-1 border border-purple-200 text-purple-600 hover:bg-purple-50 rounded-lg py-1.5 text-xs font-medium"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => setDeleteId(p.id)}
                      className="flex-1 border border-red-200 text-red-500 hover:bg-red-50 rounded-lg py-1.5 text-xs font-medium"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {meta && meta.last_page > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              {Array.from({ length: meta.last_page }, (_, i) => i + 1).map(
                (p) => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`w-9 h-9 rounded-lg text-sm font-medium ${page === p ? "bg-purple-600 text-white" : "bg-white text-gray-600 hover:bg-gray-50 border"}`}
                  >
                    {p}
                  </button>
                ),
              )}
            </div>
          )}
        </>
      )}

      {/* Delete Confirm */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full">
            <h3 className="font-bold text-gray-800 mb-2">Hapus Produk?</h3>
            <p className="text-gray-500 text-sm mb-4">
              Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="flex-1 border rounded-lg py-2 text-sm"
              >
                Batal
              </button>
              <button
                onClick={() => handleDelete(deleteId)}
                className="flex-1 bg-red-500 text-white rounded-lg py-2 text-sm font-medium"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Create/Edit */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
              <h2 className="font-bold text-gray-800">
                {editId ? "Edit Produk" : "Tambah Produk Baru"}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600 text-xl"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-5">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg">
                  {error}
                </div>
              )}

              {/* Nama */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nama Produk *
                </label>
                <input
                  value={form.name}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, name: e.target.value }))
                  }
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Kain Sasirangan Motif..."
                />
              </div>

              {/* Kategori + Jenis */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Kategori *
                  </label>
                  <select
                    value={form.category_id}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, category_id: e.target.value }))
                    }
                    className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="">Pilih kategori</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Jenis Produk *
                  </label>
                  <select
                    value={form.product_type}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, product_type: e.target.value }))
                    }
                    className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    {PRODUCT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t.replace("_", " ")}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Motif */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nama Motif
                  </label>
                  <input
                    value={form.motif}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, motif: e.target.value }))
                    }
                    className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Gigi Haruan"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Kategori Motif
                  </label>
                  <select
                    value={form.motif_category}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, motif_category: e.target.value }))
                    }
                    className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="">Pilih kategori motif</option>
                    {MOTIF_CATEGORIES.map((m) => (
                      <option key={m} value={m}>
                        {m.replace("_", " ")}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Harga + Berat */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Harga Dasar (Rp) *
                  </label>
                  <input
                    type="number"
                    value={form.base_price}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, base_price: e.target.value }))
                    }
                    className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="150000"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Berat (gram) *
                  </label>
                  <input
                    type="number"
                    value={form.weight}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, weight: e.target.value }))
                    }
                    className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="300"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Min. Order
                  </label>
                  <input
                    type="number"
                    value={form.min_order}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, min_order: e.target.value }))
                    }
                    className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>

              {/* Status + Custom Order */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, status: e.target.value }))
                    }
                    className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="active">Aktif</option>
                    <option value="inactive">Nonaktif</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <label className="flex items-center gap-2 cursor-pointer pb-2">
                    <input
                      type="checkbox"
                      checked={form.is_custom_order}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          is_custom_order: e.target.checked,
                        }))
                      }
                      className="w-4 h-4 rounded accent-purple-600"
                    />
                    <span className="text-sm text-gray-700">
                      Terima Custom Order
                    </span>
                  </label>
                </div>
              </div>

              {/* Deskripsi */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Deskripsi *
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, description: e.target.value }))
                  }
                  rows={3}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Deskripsi produk..."
                />
              </div>

              {/* Cerita Produk */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Cerita Produk{" "}
                  <span className="text-gray-400 font-normal">(opsional)</span>
                </label>
                <textarea
                  value={form.product_story}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, product_story: e.target.value }))
                  }
                  rows={3}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Cerita di balik produk ini..."
                />
              </div>

              {/* Varian */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700">
                    Varian Produk *
                  </label>
                  <button
                    onClick={addVariant}
                    className="text-purple-600 text-xs hover:underline"
                  >
                    + Tambah Varian
                  </button>
                </div>
                <div className="space-y-3">
                  {form.variants.map((v, i) => (
                    <div key={i} className="border rounded-lg p-3 bg-gray-50">
                      <div className="grid grid-cols-5 gap-2 items-center">
                        <div className="col-span-1">
                          <label className="text-xs text-gray-500 mb-1 block">
                            Warna
                          </label>
                          <input
                            value={v.color}
                            onChange={(e) =>
                              setVariant(i, "color", e.target.value)
                            }
                            className="w-full border rounded px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-purple-500"
                            placeholder="Merah"
                          />
                        </div>
                        <div className="col-span-1 flex flex-col">
                          <label className="text-xs text-gray-500 mb-1 block">
                            Kode Warna
                          </label>
                          <input
                            type="color"
                            value={v.color_hex}
                            onChange={(e) =>
                              setVariant(i, "color_hex", e.target.value)
                            }
                            className="w-full h-8 border rounded cursor-pointer"
                          />
                        </div>
                        <div className="col-span-1">
                          <label className="text-xs text-gray-500 mb-1 block">
                            Ukuran
                          </label>
                          <input
                            value={v.size}
                            onChange={(e) =>
                              setVariant(i, "size", e.target.value)
                            }
                            className="w-full border rounded px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-purple-500"
                            placeholder="M / 2x3m"
                          />
                        </div>
                        <div className="col-span-1">
                          <label className="text-xs text-gray-500 mb-1 block">
                            Harga *
                          </label>
                          <input
                            type="number"
                            value={v.price}
                            onChange={(e) =>
                              setVariant(i, "price", e.target.value)
                            }
                            className="w-full border rounded px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-purple-500"
                            placeholder="150000"
                          />
                        </div>
                        <div className="col-span-1 flex items-end gap-1">
                          <div className="flex-1">
                            <label className="text-xs text-gray-500 mb-1 block">
                              Stok *
                            </label>
                            <input
                              type="number"
                              value={v.stock}
                              onChange={(e) =>
                                setVariant(i, "stock", e.target.value)
                              }
                              className="w-full border rounded px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-purple-500"
                              placeholder="10"
                            />
                          </div>
                          {form.variants.length > 1 && (
                            <button
                              onClick={() => removeVariant(i)}
                              className="text-red-400 hover:text-red-600 pb-1"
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
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 bg-white border-t px-6 py-4 flex gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 border rounded-lg py-2.5 text-sm text-gray-600 hover:bg-gray-50"
              >
                Batal
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 bg-purple-600 hover:bg-purple-700 disabled:opacity-60 text-white rounded-lg py-2.5 text-sm font-medium"
              >
                {saving
                  ? "Menyimpan..."
                  : editId
                    ? "Simpan Perubahan"
                    : "Tambah Produk"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
