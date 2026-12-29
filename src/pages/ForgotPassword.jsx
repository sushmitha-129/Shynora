import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { AuthLayout, Field, ErrorBox, btnCls } from "../components/AuthLayout";
export default function ForgotPassword(){
 const [email,setEmail]=useState(""); const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
 const {forgotPassword}=useAuth(); const navigate=useNavigate();
 const submit=async(e)=>{e.preventDefault();setBusy(true);setError("");
  try{ await forgotPassword(email.trim()); navigate(`/reset-password?email=${encodeURIComponent(email.trim())}`); }
  catch(err){ setError(err.message); } setBusy(false);};
 return <AuthLayout title="Forgot Password?" subtitle="Enter your account email and we'll send a 6-digit reset code."
  footer={<>Remembered it? <Link to="/login" className="text-[#2f4f46] font-semibold">Back to login</Link></>}>
  <form onSubmit={submit}><ErrorBox error={error}/>
   <Field label="Email" type="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)}/>
   <button disabled={busy} className={btnCls}>{busy?"Sending code...":"Send Reset Code"}</button>
  </form></AuthLayout>;
}
