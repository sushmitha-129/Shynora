const BASE = import.meta.env.VITE_API_URL || "";
export const token = () => localStorage.getItem("shynora_token");
export async function api(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, { ...options,
    headers: { "Content-Type": "application/json", ...(token() ? { Authorization: `Bearer ${token()}` } : {}), ...(options.headers || {}) } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { const e = new Error(data.error || "Something went wrong. Please try again."); e.code = data.code; e.status = res.status; e.data = data; throw e; }
  return data;
}
export const getAllProducts = async () => (await api("/api/products")).products;
export const getProduct = async (id) => (await api(`/api/products/${id}`)).product;
export const addProduct = async (p) => (await api("/api/products", { method: "POST", body: JSON.stringify(p) })).product;
export const updateProduct = async (id, p) => (await api(`/api/products/${id}`, { method: "PATCH", body: JSON.stringify(p) })).product;
export const deleteProduct = async (id) => api(`/api/products/${id}`, { method: "DELETE" });
export const STATUS_LABELS = { pending_payment:"Payment Pending", awaiting_payment:"Awaiting Payment", placed:"Order Placed", confirmed:"Confirmed", dispatched:"Dispatched", shipped:"Shipped", out_for_delivery:"Out for Delivery", delivered:"Delivered", cancelled:"Cancelled", payment_pending:"Payment Pending" };
export const statusLabel = (s) => STATUS_LABELS[s] || s;
