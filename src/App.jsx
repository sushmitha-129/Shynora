import { Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home"; import Collections from "./pages/Collections"; import ProductDetails from "./pages/ProductDetails";
import Login from "./pages/Login"; import Signup from "./pages/Signup"; import VerifyEmail from "./pages/VerifyEmail";
import ForgotPassword from "./pages/ForgotPassword"; import ResetPassword from "./pages/ResetPassword";
import Cart from "./pages/Cart"; import Checkout from "./pages/Checkout"; import Orders from "./pages/Orders"; import Profile from "./pages/Profile";
import Layout from "./components/Layout"; import CartProvider from "./context/CartContext"; import AuthProvider from "./context/AuthContext";
import AdminLogin from "./pages/admin/AdminLogin"; import AdminDashboard from "./pages/admin/AdminDashboard"; import AdminRoute from "./components/admin/AdminRoute";
export default function App(){return <AuthProvider><CartProvider><Routes>
<Route element={<Layout/>}>
 <Route path="/" element={<Home/>}/><Route path="/collections" element={<Collections/>}/>
 <Route path="/product/:id" element={<ProductDetails/>}/><Route path="/login" element={<Login/>}/>
 <Route path="/signup" element={<Signup/>}/><Route path="/verify-email" element={<VerifyEmail/>}/>
 <Route path="/forgot-password" element={<ForgotPassword/>}/><Route path="/reset-password" element={<ResetPassword/>}/>
 <Route path="/cart" element={<Cart/>}/><Route path="/checkout" element={<Checkout/>}/>
 <Route path="/orders" element={<Orders/>}/><Route path="/profile" element={<Profile/>}/>
</Route>
<Route path="/admin/login" element={<AdminLogin/>}/>
<Route path="/admin" element={<AdminRoute><AdminDashboard/></AdminRoute>}/>
<Route path="/admin/dashboard" element={<Navigate to="/admin" replace/>}/>
<Route path="*" element={<Navigate to="/" replace/>}/>
</Routes></CartProvider></AuthProvider>;}
