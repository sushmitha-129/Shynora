import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
export default function Login(){
 const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
 const {login}=useAuth(); const navigate=useNavigate(); const location=useLocation();
 const submit=async(e)=>{e.preventDefault();setBusy(true);setError("");try{await login(email,password);navigate(location.state?.redirectTo||"/");}catch(err){setError(err.message);}setBusy(false);};
 return <div className="min-h-screen bg-[#f8f3ef] flex items-center justify-center p-6"><form onSubmit={submit} className="bg-[#fffaf7] rounded-[40px] shadow-xl w-full max-w-md p-8 text-center">
 <h1 className="text-4xl font-bold text-[#2f4f46]">Welcome Back</h1><p className="text-gray-500 mt-2">Login to continue shopping</p>
 <img src="/images/cartoons.png" alt="" className="w-56 mx-auto mt-2 mb-2"/>
 {error&&<p className="text-red-600 mb-4">{error}</p>}
 <input type="email" required placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} className="w-full p-4 rounded-full border mb-4"/>
 <input type="password" required placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} className="w-full p-4 rounded-full border mb-4"/>
 <button disabled={busy} className="w-full bg-[#2f4f46] text-white py-4 rounded-full text-lg">{busy?"Logging in...":"Login"}</button>
 <p className="mt-6">Don't have an account?<Link to="/signup" className="ml-2 text-[#2f4f46] font-semibold">Sign Up</Link></p></form></div>;
}
