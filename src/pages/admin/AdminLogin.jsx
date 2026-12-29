import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { AuthLayout, Field, PasswordField, ErrorBox, btnCls } from "../../components/AuthLayout";
export default function AdminLogin(){
 const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
 const {login,logout}=useAuth(); const navigate=useNavigate();
 const submit=async(e)=>{e.preventDefault();setBusy(true);setError("");
  try{ const u=await login(email.trim(),password);
   if(u.role!=="admin"){ logout(); setError("Access denied. This account is not an admin. Admin email is set in server env ADMIN_EMAILS."); }
   else navigate("/admin",{replace:true});
  }catch(err){ if(err.code==="EMAIL_NOT_VERIFIED") navigate(`/verify-email?email=${encodeURIComponent(email.trim())}`); else setError(err.message); }
  setBusy(false);};
 return <AuthLayout title="Admin Login" subtitle="Sign in with the Shynora admin account to manage products and orders."
  footer={<Link to="/" className="text-[#2f4f46] font-semibold">Back to store</Link>}>
  <form onSubmit={submit}><ErrorBox error={error}/>
   <Field label="Admin email" type="email" required autoComplete="email" placeholder="admin email" value={email} onChange={e=>setEmail(e.target.value)}/>
   <PasswordField value={password} onChange={e=>setPassword(e.target.value)} placeholder="Admin password" autoComplete="current-password"/>
   <button disabled={busy} className={btnCls}>{busy?"Logging in...":"Open Admin Dashboard"}</button>
  </form></AuthLayout>;
}
