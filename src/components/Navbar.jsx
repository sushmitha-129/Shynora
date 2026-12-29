import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiShoppingBag, FiMenu, FiX } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
export default function Navbar(){
 const {user,logout}=useAuth(); const {cartItems}=useCart(); const navigate=useNavigate(); const [open,setOpen]=useState(false);
 const count=cartItems.reduce((s,i)=>s+i.quantity,0);
 const links=[["Home","/"],["Collections","/collections"],["My Orders","/orders"],...(user?.role==="admin"?[["Admin","/admin"]]:[])];
 return <header className="sticky top-0 z-40 bg-[#f8f3ef]/95 backdrop-blur border-b border-[#e8cfc9]/60">
  <nav className="flex justify-between items-center gap-3 px-4 sm:px-6 md:px-12 py-4 max-w-7xl mx-auto">
   <button className="md:hidden p-2 -ml-2" aria-label="Menu" onClick={()=>setOpen(!open)}>{open?<FiX size={24}/>:<FiMenu size={24}/>}</button>
   <Link to="/"><h1 className="text-2xl sm:text-3xl font-serif font-semibold tracking-wide">SHYNORA</h1></Link>
   <div className="hidden md:flex gap-7 text-sm">
    {links.map(([label,to])=><Link key={to} to={to} className="hover:text-[#2f4f46] font-medium py-2">{label}</Link>)}
    <a href="https://instagram.com/the.shynora" target="_blank" rel="noreferrer" className="py-2">Instagram</a>
   </div>
   <div className="flex items-center gap-3 sm:gap-5">
    {user ? <>
      {user.role==="admin"&&<Link to="/admin" className="hidden sm:inline bg-[#e8cfc9] text-[#2f4f46] px-4 py-2 rounded-full text-sm font-semibold">Admin</Link>}
      <Link to="/profile" aria-label="Profile" className="w-10 h-10 rounded-full bg-[#2f4f46] text-white flex items-center justify-center font-bold">{(user.name||user.email).charAt(0).toUpperCase()}</Link>
      <button onClick={()=>{logout();navigate("/");}} className="hidden sm:inline text-sm py-2">Logout</button>
    </> : <>
      <Link to="/login" className="text-sm py-2">Login</Link>
      <Link to="/signup" className="bg-[#2f4f46] text-white px-4 sm:px-5 py-2.5 rounded-full text-sm">Sign Up</Link>
    </>}
    <Link to="/cart" aria-label="Cart" className="relative p-1"><FiShoppingBag size={22}/>{count>0&&<span className="absolute -top-1.5 -right-2 bg-red-500 text-white text-[11px] w-5 h-5 rounded-full flex items-center justify-center">{count}</span>}</Link>
   </div>
  </nav>
  {open&&<div className="md:hidden px-4 pb-4 flex flex-col bg-[#fffaf7] border-t border-[#e8cfc9]/60">
   {links.map(([label,to])=><Link key={to} to={to} onClick={()=>setOpen(false)} className="py-3.5 border-b border-[#f0e2dc] font-medium">{label}</Link>)}
   <a href="https://instagram.com/the.shynora" target="_blank" rel="noreferrer" className="py-3.5 border-b border-[#f0e2dc] font-medium">Instagram</a>
   {user&&<button onClick={()=>{logout();setOpen(false);navigate("/");}} className="py-3.5 text-left font-medium">Logout ({user.email})</button>}
  </div>}
 </header>;
}
