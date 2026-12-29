import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { AuthLayout, Field, PasswordField, ErrorBox, btnCls } from "../components/AuthLayout";
export default function Signup(){
 const [name,setName]=useState(""); const [email,setEmail]=useState(""); const [password,setPassword]=useState("");
 const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
 const {register}=useAuth(); const navigate=useNavigate();
 const checks=[["8+ characters",password.length>=8],["A letter",/[A-Za-z]/.test(password)],["A number",/\d/.test(password)]];
 const submit=async(e)=>{e.preventDefault();setBusy(true);setError("");
  try{ await register(name.trim(),email.trim(),password); navigate(`/verify-email?email=${encodeURIComponent(email.trim())}`); }
  catch(err){ setError(err.message); } setBusy(false);};
 return <AuthLayout title="Create Account" subtitle="Join the Shynora family. We'll email you a 6-digit code to verify it's really you."
  footer={<>Already have an account? <Link to="/login" className="text-[#2f4f46] font-semibold">Login</Link></>}>
  <form onSubmit={submit}><ErrorBox error={error}/>
   <Field label="Full name" required autoComplete="name" placeholder="Your name" value={name} onChange={e=>setName(e.target.value)}/>
   <Field label="Email" type="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)}/>
   <PasswordField value={password} onChange={e=>setPassword(e.target.value)} placeholder="Create a strong password" autoComplete="new-password"/>
   <div className="flex flex-wrap gap-2 -mt-1 mb-6">{checks.map(([label,ok])=>
    <span key={label} className={`text-xs px-3 py-1.5 rounded-full ${ok?"bg-[#2f4f46] text-white":"bg-[#f0e2dc] text-gray-600"}`}>{ok?"✓ ":""}{label}</span>)}</div>
   <button disabled={busy||checks.some(c=>!c[1])} className={btnCls}>{busy?"Sending code...":"Create Account & Verify Email"}</button>
  </form></AuthLayout>;
}
