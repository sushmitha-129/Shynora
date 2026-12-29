/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../services/api";
const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);
export default function AuthProvider({ children }) {
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem("shynora_user")); } catch { return null; } });
  useEffect(() => { if (localStorage.getItem("shynora_token")) api("/api/auth/me").then(d => setUser(d.user)).catch(() => { localStorage.removeItem("shynora_token"); localStorage.removeItem("shynora_user"); setUser(null); }); }, []);
  const save = (d) => { localStorage.setItem("shynora_token", d.token); localStorage.setItem("shynora_user", JSON.stringify(d.user)); setUser(d.user); return d.user; };
  const login = async (email, password) => save(await api("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }));
  const register = async (name, email, password) => save(await api("/api/auth/register", { method: "POST", body: JSON.stringify({ name, email, password }) }));
  const logout = () => { localStorage.removeItem("shynora_token"); localStorage.removeItem("shynora_user"); setUser(null); };
  return <AuthContext.Provider value={{ user, login, register, logout }}>{children}</AuthContext.Provider>;
}
