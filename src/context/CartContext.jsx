/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { api } from "../services/api";
import { useAuth } from "./AuthContext";
const CartContext = createContext();
export const useCart = () => useContext(CartContext);
const loadLocal = () => { try { return JSON.parse(localStorage.getItem("shynora_cart")) || []; } catch { return []; } };

// Cart sync: guest cart lives in localStorage; once logged in the cart is
// stored server-side per account, so mobile + laptop show the same cart.
// On login, guest items merge into the saved cart (owner flag prevents the
// local mirror of a synced cart from being merged again and doubling).
export default function CartProvider({ children }) {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState(loadLocal);
  const [cartReady, setCartReady] = useState(true);
  const syncedFor = useRef(null);
  const skipSync = useRef(false);
  useEffect(() => { localStorage.setItem("shynora_cart", JSON.stringify(cartItems)); }, [cartItems]);
  useEffect(() => {
    if (!user) { syncedFor.current = null; return; }
    if (syncedFor.current === user.id) return;
    syncedFor.current = user.id;
    (async () => {
      try {
        const owner = localStorage.getItem("shynora_cart_owner");
        const local = loadLocal();
        const data = (owner !== user.id && local.length)
          ? await api("/api/cart", { method: "POST", body: JSON.stringify({ items: local }) })
          : await api("/api/cart");
        skipSync.current = true;
        setCartItems(data.cart || []);
        localStorage.setItem("shynora_cart_owner", user.id);
      } catch { /* keep local cart if offline */ }
      setCartReady(true);
    })();
  }, [user]);
  const prevUser = useRef(null);
  useEffect(() => {
    if (prevUser.current && !user) {
      skipSync.current = true; setCartItems([]);
      localStorage.setItem("shynora_cart_owner", "guest");
    }
    prevUser.current = user;
  }, [user]);
  useEffect(() => {
    if (!user || syncedFor.current !== user.id) return;
    if (skipSync.current) { skipSync.current = false; return; }
    const t = setTimeout(() => {
      api("/api/cart", { method: "PUT", body: JSON.stringify({ items: cartItems }) }).catch(() => {});
    }, 400);
    return () => clearTimeout(t);
  }, [cartItems, user]);
  const addToCart = (product) => { setCartItems(prev => { const ex = prev.find(i => i.id === product.id); return ex ? prev.map(i => i.id === product.id ? { ...i, quantity: Math.min(10, i.quantity + 1) } : i) : [...prev, { ...product, quantity: 1 }]; }); return true; };
  const increaseQuantity = (id) => setCartItems(p => p.map(i => i.id === id ? { ...i, quantity: Math.min(10, i.quantity + 1) } : i));
  const decreaseQuantity = (id) => setCartItems(p => p.map(i => i.id === id ? { ...i, quantity: i.quantity - 1 } : i).filter(i => i.quantity > 0));
  const removeItem = (id) => setCartItems(p => p.filter(i => i.id !== id));
  const clearCart = () => { setCartItems([]); if (user) api("/api/cart", { method: "DELETE" }).catch(() => {}); };
  return <CartContext.Provider value={{ cartItems, cartReady, addToCart, increaseQuantity, decreaseQuantity, removeItem, clearCart }}>{children}</CartContext.Provider>;
}
