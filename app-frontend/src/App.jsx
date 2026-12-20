import { Routes, Route, Navigate } from "react-router-dom";
import { CartProvider } from "./context/CartContext";
import { useAuth } from "./context/AuthContext";
import CustomerLayout from "./components/layout/CustomerLayout";
import AdminLayout from "./components/layout/AdminLayout";
import MenuPage from "./pages/customer/MenuPage";
import MenuDetailPage from "./pages/customer/MenuDetailPage";
import CartPage from "./pages/customer/CartPage";
import CheckoutPage from "./pages/customer/CheckoutPage";
import OrderSuccessPage from "./pages/customer/OrderSuccessPage";
import TrackOrderPage from "./pages/customer/TrackOrderPage";
import ChatWidget from "./components/chat/ChatWidget";
import LoginPage from "./pages/admin/LoginPage";
import OrdersPage from "./pages/admin/OrdersPage";
import AnalyticsPage from "./pages/admin/AnalyticsPage";
import OrderDetailPage from "./pages/admin/OrderDetailPage";
import OfflineOrderPage from "./pages/admin/OfflineOrderPage";
import MenuManagementPage from "./pages/admin/MenuManagementPage";
import AiQueuePage from "./pages/admin/AiQueuePage";

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();

  return isAuthenticated ? children : <Navigate to="/admin/login" replace />;
}

function App() {
  const { isAuthenticated } = useAuth();

  return (
    <CartProvider>
      <Routes>
        <Route element={<CustomerLayout />}>
          <Route path="/" element={<MenuPage />} />
        </Route>
        <Route path="/menu/:id" element={<MenuDetailPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/order/:code" element={<OrderSuccessPage />} />
        <Route path="/track" element={<TrackOrderPage />} />
        <Route path="/chat" element={<ChatWidget />} />

        <Route
          path="/admin/login"
          element={
            isAuthenticated ? <Navigate to="/admin/orders" replace /> : <LoginPage />
          }
        />

        {/* Semua halaman admin wajib login */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="orders" replace />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="orders/offline" element={<OfflineOrderPage />} />
          <Route path="orders/:id" element={<OrderDetailPage />} />
          <Route path="analitik" element={<AnalyticsPage />} />
          <Route path="ai" element={<AiQueuePage />} />
          <Route path="menu" element={<MenuManagementPage />} />
        </Route>
      </Routes>
    </CartProvider>
  );
}

export default App;