import { Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Collections from "./pages/Collections";
import ProductDetails from "./pages/ProductDetails";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Cart from "./pages/Cart";

import Layout from "./components/Layout";

import CartProvider from "./context/CartContext";

import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";

import AdminRoute from "./components/admin/AdminRoute";

function App() {
  return (
    <CartProvider>
      <Routes>

        {/* Customer Pages */}
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />

          <Route
            path="/collections"
            element={<Collections />}
          />

          <Route
            path="/product/:id"
            element={<ProductDetails />}
          />

          <Route
            path="/login"
            element={<Login />}
          />

          <Route
            path="/signup"
            element={<Signup />}
          />

          <Route
            path="/cart"
            element={<Cart />}
          />
        </Route>

        {/* Admin Pages */}

        <Route
          path="/admin/login"
          element={<AdminLogin />}
        />

        <Route
          path="/admin/dashboard"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />

      </Routes>
    </CartProvider>
  );
}

export default App;