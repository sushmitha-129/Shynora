import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { AuthLayout, ErrorBox, OtpInput, btnCls, homeFor } from "../components/AuthLayout";
export default function VerifyEmail(){
 const [params]=useSearchParams(); const email=params.get("email")||"";
 const [otp,setOtp]=useState(""); const [error,setError]=useState(""); const [msg,setMsg]=useState(""); const [busy,setBusy]=useState(false); const [cool,setCool]=useState(0);
 const {verifyEmail,resendOtp}=useAuth(); const navigate=useNavigate();
 useEffect(()=>{ if(cool<=0) return; const t=setTimeout(()=>setCool(cool-1),1000); return ()=>clearTimeout(t); },[cool]);
 const submit=async(e)=>{e.preventDefault();setBusy(true);setError("");
  try{ const u=await verifyEmail(email,otp); navigate(homeFor(u,"/collections"),{replace:true}); }
  catch(err){ setError(err.message); } setBusy(false);};
 const resend=async()=>{setError("");setMsg("");
  try{ await resendOtp(email); setMsg("New code sent. Check your inbox and spam folder."); setCool(60); }
  catch(err){ setError(err.message); if(err.status===429) setCool(60); }};
 return <AuthLayout title="Verify Your Email" subtitle={`Enter the 6-digit code sent to ${email||"your email"}. It expires in 10 minutes.`}
  footer={<>Wrong email? <Link to="/signup" className="text-[#2f4f46] font-semibold">Sign up again</Link></>}>
  <form onSubmit={submit}><ErrorBox error={error}/>
   {msg&&<p className="bg-green-50 border border-green-200 text-green-800 rounded-2xl px-4 py-3 mb-5 text-sm">{msg}</p>}
   <OtpInput value={otp} onChange={setOtp}/>
   <button disabled={busy||otp.length!==6} className={btnCls}>{busy?"Verifying...":"Verify & Continue"}</button>
   <button type="button" disabled={cool>0} onClick={resend} className="w-full mt-4 py-3 text-[#2f4f46] font-semibold disabled:text-gray-400 min-h-[48px]">
    {cool>0?`Resend code in ${cool}s`:"Resend code"}</button>
  </form></AuthLayout>;
}
