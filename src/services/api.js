const BASE = import.meta.env.VITE_API_URL || "";
export const token = () => localStorage.getItem("shynora_token");
export async function api(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(token() ? { Authorization: `Bearer ${token()}` } : {}), ...(options.headers || {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
  return data;
}
export const getAllProducts = async () => (await api("/api/products")).products;
export const getProduct = async (id) => (await api(`/api/products/${id}`)).product;
export const addProduct = async (p) => (await api("/api/products", { method: "POST", body: JSON.stringify(p) })).product;
export const deleteProduct = async (id) => api(`/api/products/${id}`, { method: "DELETE" });
