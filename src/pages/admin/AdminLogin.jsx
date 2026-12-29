import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
export default function AdminLogin(){
 const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [error,setError]=useState("");
 const {login,logout}=useAuth(); const navigate=useNavigate();
 const submit=async(e)=>{e.preventDefault();try{const u=await login(email,password); if(u.role!=="admin"){logout();setError("Access denied. Admins only.");return;} navigate("/admin/dashboard");}catch(err){setError(err.message);}};
 return <div className="min-h-screen flex items-center justify-center bg-[#faf8f5] p-6"><form onSubmit={submit} className="bg-white p-10 rounded-3xl shadow-lg w-full max-w-md">
 <h1 className="text-4xl font-serif text-center mb-2">SHYNORA</h1><h2 className="text-2xl text-center mb-8">Admin Login</h2>
 {error&&<p className="text-red-600 mb-4 text-center">{error}</p>}
 <input type="email" required placeholder="Admin Email" value={email} onChange={e=>setEmail(e.target.value)} className="w-full border rounded-xl p-4 mb-4"/>
 <input type="password" required placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} className="w-full border rounded-xl p-4 mb-6"/>
 <button className="w-full bg-[#2f4f46] text-white py-4 rounded-xl">Login</button>
 <p className="text-sm text-gray-500 mt-4 text-center">Admin email is set in server env ADMIN_EMAILS, then register once with that email.</p></form></div>;
}
