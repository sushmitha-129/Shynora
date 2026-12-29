/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from "react";
const CartContext = createContext();
export const useCart = () => useContext(CartContext);
export default function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => { try { return JSON.parse(localStorage.getItem("shynora_cart")) || []; } catch { return []; } });
  useEffect(() => localStorage.setItem("shynora_cart", JSON.stringify(cartItems)), [cartItems]);
  const addToCart = (product) => { setCartItems(prev => { const ex = prev.find(i => i.id === product.id); return ex ? prev.map(i => i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i) : [...prev, { ...product, quantity: 1 }]; }); return true; };
  const increaseQuantity = (id) => setCartItems(p => p.map(i => i.id === id ? { ...i, quantity: i.quantity + 1 } : i));
  const decreaseQuantity = (id) => setCartItems(p => p.map(i => i.id === id ? { ...i, quantity: i.quantity - 1 } : i).filter(i => i.quantity > 0));
  const removeItem = (id) => setCartItems(p => p.filter(i => i.id !== id));
  const clearCart = () => setCartItems([]);
  return <CartContext.Provider value={{ cartItems, addToCart, increaseQuantity, decreaseQuantity, removeItem, clearCart }}>{children}</CartContext.Provider>;
}
