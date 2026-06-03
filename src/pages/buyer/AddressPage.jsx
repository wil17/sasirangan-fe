import { useState, useEffect } from "react";
import api from "../../services/api";

const empty = {
  label: "Rumah",
  recipient_name: "",
  phone: "",
  address: "",
  city: "",
  province: "",
  postal_code: "",
  is_primary: false,
};

export default function AddressPage() {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    fetchAddresses();
  }, []);

  const fetchAddresses = async () => {
    setLoading(true);
    try {
      const res = await api.get("/buyer/addresses");
      setAddresses(res.data.data || []);
    } catch {
      /* silent */
    }
    setLoading(false);
  };

  const openCreate = () => {
    setEditId(null);
    setForm(empty);
    setShowModal(true);
  };
  const openEdit = (a) => {
    setEditId(a.id);
    setForm({
      label: a.label,
      recipient_name: a.recipient_name,
      phone: a.phone,
      address: a.address,
      city: a.city,
      province: a.province,
      postal_code: a.postal_code,
      is_primary: a.is_primary,
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editId) await api.put(`/buyer/addresses/${editId}`, form);
      else await api.post("/buyer/addresses", form);
      setShowModal(false);
      fetchAddresses();
    } catch {
      /* silent */
    }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/buyer/addresses/${id}`);
      setDeleteId(null);
      fetchAddresses();
    } catch {
      /* silent */
    }
  };

  const f = (field) => ({
    value: form[field],
    onChange: (e) => setForm((p) => ({ ...p, [field]: e.target.value })),
  });

  if (loading)
    return (
      <div className="space-y-3">
        {[1, 2].map((i) => (
          <div key={i} className="bg-white rounded-xl h-28 animate-pulse" />
        ))}
      </div>
    );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Alamat Saya</h1>
        <button
          onClick={openCreate}
          className="bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2"
        >
          <span>+</span> Tambah Alamat
        </button>
      </div>

      {addresses.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center">
          <div className="text-5xl mb-3">📍</div>
          <p className="text-gray-500 mb-4">Belum ada alamat tersimpan</p>
          <button
            onClick={openCreate}
            className="bg-purple-600 text-white px-6 py-2.5 rounded-lg text-sm font-medium"
          >
            Tambah Alamat
          </button>
        </div>
      ) : (
        <div className="space-y-3 max-w-2xl">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-gray-800">
                      {addr.recipient_name}
                    </span>
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                      {addr.label}
                    </span>
                    {addr.is_primary && (
                      <span className="text-xs bg-purple-100 text-purple-600 px-2 py-0.5 rounded font-medium">
                        Utama
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600">{addr.phone}</p>
                  <p className="text-sm text-gray-600">{addr.address}</p>
                  <p className="text-sm text-gray-600">
                    {addr.city}, {addr.province} {addr.postal_code}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => openEdit(addr)}
                    className="text-purple-600 text-sm hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => setDeleteId(addr.id)}
                    className="text-red-400 text-sm hover:underline"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete confirm */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full">
            <h3 className="font-bold text-gray-800 mb-2">Hapus Alamat?</h3>
            <p className="text-gray-500 text-sm mb-4">
              Alamat ini akan dihapus permanen.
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

      {/* Modal Form */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
              <h2 className="font-bold text-gray-800">
                {editId ? "Edit Alamat" : "Tambah Alamat Baru"}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">
                    Label
                  </label>
                  <input
                    {...f("label")}
                    className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Rumah / Kantor"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">
                    Nama Penerima *
                  </label>
                  <input
                    {...f("recipient_name")}
                    className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">
                  No. Telepon *
                </label>
                <input
                  {...f("phone")}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="08xxx"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">
                  Alamat Lengkap *
                </label>
                <textarea
                  {...f("address")}
                  rows={2}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">
                    Kota *
                  </label>
                  <input
                    {...f("city")}
                    className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">
                    Provinsi *
                  </label>
                  <input
                    {...f("province")}
                    className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">
                    Kode Pos
                  </label>
                  <input
                    {...f("postal_code")}
                    className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_primary}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, is_primary: e.target.checked }))
                  }
                  className="w-4 h-4 accent-purple-600"
                />
                <span className="text-sm text-gray-700">
                  Jadikan alamat utama
                </span>
              </label>
            </div>
            <div className="sticky bottom-0 bg-white border-t px-6 py-4 flex gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 border rounded-lg py-2.5 text-sm text-gray-600"
              >
                Batal
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 bg-purple-600 hover:bg-purple-700 disabled:opacity-60 text-white rounded-lg py-2.5 text-sm font-medium"
              >
                {saving ? "Menyimpan..." : editId ? "Simpan" : "Tambah"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
