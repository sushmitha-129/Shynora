import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { AuthLayout, ErrorBox, OtpInput, PasswordField, btnCls, homeFor } from "../components/AuthLayout";
export default function ResetPassword(){
 const [params]=useSearchParams(); const email=params.get("email")||"";
 const [otp,setOtp]=useState(""); const [password,setPassword]=useState(""); const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
 const {resetPassword,forgotPassword}=useAuth(); const navigate=useNavigate();
 const submit=async(e)=>{e.preventDefault();setBusy(true);setError("");
  try{ const u=await resetPassword(email,otp,password); navigate(homeFor(u,"/"),{replace:true}); }
  catch(err){ setError(err.message); } setBusy(false);};
 return <AuthLayout title="Reset Password" subtitle={`Enter the code sent to ${email||"your email"} and choose a new password (8+ characters, letter + number).`}
  footer={<Link to="/login" className="text-[#2f4f46] font-semibold">Back to login</Link>}>
  <form onSubmit={submit}><ErrorBox error={error}/>
   <OtpInput value={otp} onChange={setOtp}/>
   <PasswordField label="New password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="New strong password" autoComplete="new-password"/>
   <button disabled={busy||otp.length!==6} className={btnCls}>{busy?"Resetting...":"Reset Password & Login"}</button>
   <button type="button" onClick={()=>forgotPassword(email).catch(e=>setError(e.message))} className="w-full mt-3 py-3 text-[#2f4f46] font-semibold min-h-[48px]">Resend code</button>
  </form></AuthLayout>;
}
