/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../services/api";
const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);
export default function AuthProvider({ children }) {
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem("shynora_user")); } catch { return null; } });
  const [loading, setLoading] = useState(!!localStorage.getItem("shynora_token"));
  useEffect(() => {
    if (!localStorage.getItem("shynora_token")) return;
    api("/api/auth/me").then(d => { setUser(d.user); localStorage.setItem("shynora_user", JSON.stringify(d.user)); })
      .catch(() => { localStorage.removeItem("shynora_token"); localStorage.removeItem("shynora_user"); setUser(null); })
      .finally(() => setLoading(false));
  }, []);
  const save = (d) => { localStorage.setItem("shynora_token", d.token); localStorage.setItem("shynora_user", JSON.stringify(d.user)); setUser(d.user); return d.user; };
  const login = async (email, password) => save(await api("/api/auth/login", { method:"POST", body:JSON.stringify({email,password}) }));
  const register = (name, email, password) => api("/api/auth/register", { method:"POST", body:JSON.stringify({name,email,password}) });
  const verifyEmail = async (email, otp) => save(await api("/api/auth/verify-email", { method:"POST", body:JSON.stringify({email,otp}) }));
  const resendOtp = (email) => api("/api/auth/resend-otp", { method:"POST", body:JSON.stringify({email}) });
  const forgotPassword = (email) => api("/api/auth/forgot-password", { method:"POST", body:JSON.stringify({email}) });
  const resetPassword = async (email, otp, password) => save(await api("/api/auth/reset-password", { method:"POST", body:JSON.stringify({email,otp,password}) }));
  const logout = () => { localStorage.removeItem("shynora_token"); localStorage.removeItem("shynora_user"); setUser(null); };
  return <AuthContext.Provider value={{ user, loading, login, register, verifyEmail, resendOtp, forgotPassword, resetPassword, logout }}>{children}</AuthContext.Provider>;
}
