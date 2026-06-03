import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import useAuthStore from "./store/authStore";

// Layouts
import PublicLayout from "./components/layout/PublicLayout";
import BuyerLayout from "./components/layout/BuyerLayout";
import SellerLayout from "./components/layout/SellerLayout";

// Public Pages
import HomePage from "./pages/public/HomePage";
import ProductListPage from "./pages/public/ProductListPage";
import ProductDetailPage from "./pages/public/ProductDetailPage";
import ShopListPage from "./pages/public/ShopListPage";
import ShopDetailPage from "./pages/public/ShopDetailPage";
import SearchPage from "./pages/public/SearchPage";
import LoginPage from "./pages/public/LoginPage";
import RegisterPage from "./pages/public/RegisterPage";

// Buyer Pages
import BuyerDashboard from "./pages/buyer/BuyerDashboard";
import CartPage from "./pages/buyer/CartPage";
import CheckoutPage from "./pages/buyer/CheckoutPage";
import BuyerOrdersPage from "./pages/buyer/BuyerOrdersPage";
import BuyerOrderDetailPage from "./pages/buyer/BuyerOrderDetailPage";
import WishlistPage from "./pages/buyer/WishlistPage";
import AddressPage from "./pages/buyer/AddressPage";
import BuyerChatPage from "./pages/buyer/BuyerChatPage";

// Seller Pages
import SellerDashboard from "./pages/seller/SellerDashboard";
import SellerProductsPage from "./pages/seller/SellerProductsPage";
import SellerOrdersPage from "./pages/seller/SellerOrdersPage";
import SellerShopPage from "./pages/seller/SellerShopPage";
import SellerChatPage from "./pages/seller/SellerChatPage";

// Route Guards
const PrivateRoute = ({ children, role }) => {
  const { isAuthenticated, user } = useAuthStore();
  if (!isAuthenticated()) return <Navigate to="/login" replace />;
  if (role && user?.role !== role) return <Navigate to="/" replace />;
  return children;
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<ProductListPage />} />
          <Route path="/products/:slug" element={<ProductDetailPage />} />
          <Route path="/shops" element={<ShopListPage />} />
          <Route path="/shops/:slug" element={<ShopDetailPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* Buyer Routes */}
        <Route
          element={
            <PrivateRoute role="buyer">
              <BuyerLayout />
            </PrivateRoute>
          }
        >
          <Route path="/buyer" element={<BuyerDashboard />} />
          <Route path="/buyer/cart" element={<CartPage />} />
          <Route path="/buyer/checkout" element={<CheckoutPage />} />
          <Route path="/buyer/orders" element={<BuyerOrdersPage />} />
          <Route path="/buyer/orders/:id" element={<BuyerOrderDetailPage />} />
          <Route path="/buyer/wishlist" element={<WishlistPage />} />
          <Route path="/buyer/addresses" element={<AddressPage />} />
          <Route path="/buyer/chat" element={<BuyerChatPage />} />
        </Route>

        {/* Seller Routes */}
        <Route
          element={
            <PrivateRoute role="seller">
              <SellerLayout />
            </PrivateRoute>
          }
        >
          <Route path="/seller" element={<SellerDashboard />} />
          <Route path="/seller/products" element={<SellerProductsPage />} />
          <Route path="/seller/orders" element={<SellerOrdersPage />} />
          <Route path="/seller/shop" element={<SellerShopPage />} />
          <Route path="/seller/chat" element={<SellerChatPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
