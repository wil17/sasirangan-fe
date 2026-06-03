import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import useAuthStore from "../../store/authStore";
import api from "../../services/api";

const formatPrice = (price) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(price || 0);

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isBuyer } = useAuthStore();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [addingCart, setAddingCart] = useState(false);
  const [cartSuccess, setCartSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState("deskripsi");

  useEffect(() => {
    api
      .get(`/products/${slug}`)
      .then((res) => {
        const p = res.data.data;
        setProduct(p);
        if (p.variants?.length > 0) setSelectedVariant(p.variants[0]);
      })
      .catch(() => navigate("/products"))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleAddToCart = async () => {
    if (!isAuthenticated()) return navigate("/login");
    if (!isBuyer())
      return alert("Hanya buyer yang bisa menambahkan ke keranjang.");
    if (!selectedVariant) return alert("Pilih varian produk terlebih dahulu.");

    setAddingCart(true);
    try {
      await api.post("/buyer/cart", {
        product_id: product.id,
        variant_id: selectedVariant.id,
        quantity,
      });
      setCartSuccess(true);
      setTimeout(() => setCartSuccess(false), 3000);
    } catch (err) {
      alert(err.response?.data?.message || "Gagal menambahkan ke keranjang.");
    } finally {
      setAddingCart(false);
    }
  };

  const handleBuyNow = async () => {
    await handleAddToCart();
    navigate("/buyer/cart");
  };

  if (loading)
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="aspect-square bg-gray-100 rounded-2xl animate-pulse" />
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-8 bg-gray-100 rounded animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );

  if (!product) return null;

  const price = selectedVariant?.price || product.base_price;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-400 mb-6">
        <Link to="/" className="hover:text-purple-600">
          Beranda
        </Link>
        <span>/</span>
        <Link to="/products" className="hover:text-purple-600">
          Produk
        </Link>
        <span>/</span>
        <span className="text-gray-700 truncate">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        {/* Foto Produk */}
        <div>
          <div className="aspect-square bg-purple-50 rounded-2xl overflow-hidden mb-3">
            {product.images?.length > 0 ? (
              <img
                src={product.images[activeImage]?.url}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-8xl">
                🎨
              </div>
            )}
          </div>

          {/* Thumbnail */}
          {product.images?.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`w-16 h-16 rounded-lg overflow-hidden shrink-0 border-2 transition ${
                    activeImage === i
                      ? "border-purple-500"
                      : "border-transparent"
                  }`}
                >
                  <img
                    src={img.url}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info Produk */}
        <div>
          {/* Toko */}
          <Link
            to={`/shops/${product.shop?.slug}`}
            className="flex items-center gap-2 mb-4 group"
          >
            <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
              <span className="text-sm">🏪</span>
            </div>
            <span className="text-sm text-gray-600 group-hover:text-purple-600">
              {product.shop?.name}
            </span>
          </Link>

          <h1 className="text-2xl font-bold text-gray-800 mb-2">
            {product.name}
          </h1>

          {/* Badge */}
          <div className="flex flex-wrap gap-2 mb-4">
            {product.motif_category && (
              <span className="bg-purple-50 text-purple-700 text-xs px-3 py-1 rounded-full">
                🎨 {product.motif_category}
              </span>
            )}
            {product.product_type && (
              <span className="bg-gray-100 text-gray-600 text-xs px-3 py-1 rounded-full">
                {product.product_type}
              </span>
            )}
            {product.is_custom_order && (
              <span className="bg-orange-50 text-orange-600 text-xs px-3 py-1 rounded-full">
                ✏️ Bisa Custom
              </span>
            )}
          </div>

          {/* Rating */}
          {product.rating_avg > 0 && (
            <div className="flex items-center gap-2 mb-4">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <span
                    key={i}
                    className={
                      i < Math.round(product.rating_avg)
                        ? "text-yellow-400"
                        : "text-gray-200"
                    }
                  >
                    ★
                  </span>
                ))}
              </div>
              <span className="text-sm text-gray-600">
                {product.rating_avg} ({product.rating_count} ulasan)
              </span>
            </div>
          )}

          {/* Harga */}
          <div className="mb-6">
            <span className="text-3xl font-bold text-purple-600">
              {formatPrice(price)}
            </span>
            {product.max_price > product.base_price && !selectedVariant && (
              <span className="text-gray-400 text-sm ml-2">
                s/d {formatPrice(product.max_price)}
              </span>
            )}
          </div>

          {/* Varian */}
          {product.variants?.length > 0 && (
            <div className="mb-6">
              <p className="text-sm font-medium text-gray-700 mb-3">
                Pilih Varian
                {selectedVariant && (
                  <span className="text-purple-600 ml-2">
                    — {selectedVariant.color}{" "}
                    {selectedVariant.size && `/ ${selectedVariant.size}`}
                  </span>
                )}
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => (
                  <button
                    key={variant.id}
                    onClick={() => setSelectedVariant(variant)}
                    disabled={variant.stock === 0}
                    className={`px-4 py-2 rounded-lg border text-sm font-medium transition ${
                      selectedVariant?.id === variant.id
                        ? "border-purple-500 bg-purple-50 text-purple-700"
                        : variant.stock === 0
                          ? "border-gray-100 text-gray-300 cursor-not-allowed"
                          : "border-gray-200 text-gray-700 hover:border-purple-300"
                    }`}
                  >
                    {variant.color && (
                      <span
                        className="inline-block w-3 h-3 rounded-full mr-2 align-middle"
                        style={{ backgroundColor: variant.color_hex || "#ccc" }}
                      />
                    )}
                    {variant.color}
                    {variant.size ? ` / ${variant.size}` : ""}
                    {variant.stock === 0 && " (Habis)"}
                  </button>
                ))}
              </div>
              {selectedVariant && (
                <p className="text-xs text-gray-400 mt-2">
                  Stok: {selectedVariant.stock} pcs
                </p>
              )}
            </div>
          )}

          {/* Quantity */}
          <div className="flex items-center gap-4 mb-6">
            <p className="text-sm font-medium text-gray-700">Jumlah</p>
            <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="px-3 py-2 hover:bg-gray-50 text-gray-600 font-medium"
              >
                −
              </button>
              <span className="px-4 py-2 text-gray-800 font-medium min-w-[3rem] text-center">
                {quantity}
              </span>
              <button
                onClick={() =>
                  setQuantity(
                    Math.min(selectedVariant?.stock || 99, quantity + 1),
                  )
                }
                className="px-3 py-2 hover:bg-gray-50 text-gray-600 font-medium"
              >
                +
              </button>
            </div>
            <span className="text-sm text-gray-400">
              Min. {product.min_order || 1} pcs
            </span>
          </div>

          {/* Success message */}
          {cartSuccess && (
            <div className="bg-green-50 text-green-700 text-sm px-4 py-3 rounded-lg mb-4">
              ✅ Produk berhasil ditambahkan ke keranjang!
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={handleAddToCart}
              disabled={addingCart || !selectedVariant}
              className="flex-1 border-2 border-purple-600 text-purple-600 py-3 rounded-xl font-semibold hover:bg-purple-50 transition disabled:opacity-50"
            >
              {addingCart ? "Menambahkan..." : "🛒 Keranjang"}
            </button>
            <button
              onClick={handleBuyNow}
              disabled={addingCart || !selectedVariant}
              className="flex-1 bg-purple-600 text-white py-3 rounded-xl font-semibold hover:bg-purple-700 transition disabled:opacity-50"
            >
              Beli Sekarang
            </button>
          </div>

          {/* WA Button */}
          {product.shop?.whatsapp && (
            <a
              href={`https://wa.me/${product.shop.whatsapp}?text=Halo, saya tertarik dengan produk ${product.name}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full mt-3 border border-green-400 text-green-600 py-2.5 rounded-xl font-medium hover:bg-green-50 transition"
            >
              <span>📱</span> Chat via WhatsApp
            </a>
          )}
        </div>
      </div>

      {/* Tabs: Deskripsi, Cerita, Ulasan */}
      <div className="border-b mb-6">
        <div className="flex gap-6">
          {[
            { key: "deskripsi", label: "Deskripsi" },
            { key: "cerita", label: "📖 Cerita Produk" },
            {
              key: "ulasan",
              label: `⭐ Ulasan (${product.rating_count || 0})`,
            },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`pb-3 text-sm font-medium border-b-2 transition ${
                activeTab === tab.key
                  ? "border-purple-600 text-purple-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === "deskripsi" && (
        <div className="prose max-w-none text-gray-600 text-sm leading-relaxed">
          <p>{product.description || "Tidak ada deskripsi."}</p>
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Berat", value: `${product.weight} gram` },
              {
                label: "Min. Pemesanan",
                value: `${product.min_order || 1} pcs`,
              },
              { label: "Motif", value: product.motif || "-" },
              { label: "Jenis", value: product.product_type || "-" },
            ].map((info) => (
              <div key={info.label} className="bg-gray-50 rounded-xl p-4">
                <p className="text-xs text-gray-400 mb-1">{info.label}</p>
                <p className="font-medium text-gray-700 text-sm">
                  {info.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "cerita" && (
        <div className="max-w-2xl">
          {product.product_story ? (
            <div className="bg-purple-50 rounded-2xl p-6 border border-purple-100">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-2xl">📖</span>
                <h3 className="font-semibold text-purple-800">
                  Cerita di Balik Produk Ini
                </h3>
              </div>
              <p className="text-gray-700 leading-relaxed">
                {product.product_story}
              </p>
            </div>
          ) : (
            <p className="text-gray-400">Belum ada cerita untuk produk ini.</p>
          )}
        </div>
      )}

      {activeTab === "ulasan" && (
        <div>
          {product.reviews?.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <div className="text-4xl mb-3">⭐</div>
              <p>Belum ada ulasan untuk produk ini.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {product.reviews?.map((review) => (
                <div
                  key={review.id}
                  className="bg-white border border-gray-100 rounded-xl p-5"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-purple-600">
                          {review.is_anonymous ? "?" : "U"}
                        </span>
                      </div>
                      <span className="text-sm font-medium text-gray-700">
                        {review.is_anonymous ? "Anonim" : "Pembeli"}
                      </span>
                    </div>
                    <div className="flex">
                      {[...Array(5)].map((_, i) => (
                        <span
                          key={i}
                          className={
                            i < review.product_rating
                              ? "text-yellow-400"
                              : "text-gray-200"
                          }
                        >
                          ★
                        </span>
                      ))}
                    </div>
                  </div>
                  <p className="text-gray-600 text-sm">
                    {review.comment || "Tidak ada komentar."}
                  </p>
                  <p className="text-xs text-gray-400 mt-2">
                    {review.created_at}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
