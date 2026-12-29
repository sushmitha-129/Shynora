import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { AuthLayout, Field, PasswordField, ErrorBox, btnCls, homeFor } from "../components/AuthLayout";
export default function Login(){
 const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
 const {login}=useAuth(); const navigate=useNavigate(); const location=useLocation();
 const submit=async(e)=>{e.preventDefault();setBusy(true);setError("");
  try{ const u=await login(email.trim(),password); navigate(homeFor(u, location.state?.redirectTo||"/"),{replace:true}); }
  catch(err){ if(err.code==="EMAIL_NOT_VERIFIED") navigate(`/verify-email?email=${encodeURIComponent(email.trim())}`); else setError(err.message); }
  setBusy(false);};
 return <AuthLayout title="Welcome Back" subtitle="Login to shop, track orders and manage your account."
  footer={<>New to Shynora? <Link to="/signup" className="text-[#2f4f46] font-semibold">Create account</Link></>}>
  <form onSubmit={submit}><ErrorBox error={error}/>
   <Field label="Email" type="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)}/>
   <PasswordField value={password} onChange={e=>setPassword(e.target.value)} placeholder="Your password" autoComplete="current-password"/>
   <div className="text-right -mt-1 mb-5"><Link to="/forgot-password" className="text-sm text-[#2f4f46] font-medium py-2">Forgot password?</Link></div>
   <button disabled={busy} className={btnCls}>{busy?"Logging in...":"Login"}</button>
  </form></AuthLayout>;
}
