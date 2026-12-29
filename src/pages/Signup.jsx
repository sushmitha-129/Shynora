import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
export default function Signup(){
 const [name,setName]=useState(""); const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
 const {register}=useAuth(); const navigate=useNavigate();
 const submit=async(e)=>{e.preventDefault();setBusy(true);setError("");try{await register(name,email,password);navigate("/collections");}catch(err){setError(err.message);}setBusy(false);};
 return <div className="min-h-screen bg-[#f8f3ef] flex items-center justify-center p-6"><form onSubmit={submit} className="bg-[#fffaf7] rounded-[40px] shadow-xl w-full max-w-md p-8 text-center">
 <h1 className="text-4xl font-bold text-[#2f4f46]">Create Account</h1><p className="text-gray-500 mt-2">Join the Shynora Family</p>
 <img src="/images/cartoons.png" alt="" className="w-56 mx-auto mt-2 mb-2"/>
 {error&&<p className="text-red-600 mb-4">{error}</p>}
 <input required placeholder="Full name" value={name} onChange={e=>setName(e.target.value)} className="w-full p-4 rounded-full border mb-4"/>
 <input type="email" required placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} className="w-full p-4 rounded-full border mb-4"/>
 <input type="password" required minLength={6} placeholder="Password (min 6 characters)" value={password} onChange={e=>setPassword(e.target.value)} className="w-full p-4 rounded-full border mb-4"/>
 <button disabled={busy} className="w-full bg-[#2f4f46] text-white py-4 rounded-full text-lg">{busy?"Creating...":"Create Account"}</button>
 <p className="mt-6">Already have an account?<Link to="/login" className="ml-2 text-[#2f4f46] font-semibold">Login</Link></p></form></div>;
}
