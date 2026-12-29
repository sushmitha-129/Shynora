import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getProduct } from "../services/api";
import { useCart } from "../context/CartContext";
export default function ProductDetails(){
 const {id}=useParams(); const [p,setP]=useState(null); const [err,setErr]=useState("");
 const {addToCart}=useCart(); const navigate=useNavigate();
 useEffect(()=>{getProduct(id).then(setP).catch(e=>setErr(e.message));},[id]);
 if(err) return <div className="p-10 sm:p-20 text-center">{err} <Link to="/collections" className="underline font-semibold">Back to collections</Link></div>;
 if(!p) return <div className="p-10 sm:p-20 text-center">Loading...</div>;
 return <div className="px-4 sm:px-6 md:px-12 py-8 md:py-12 grid md:grid-cols-2 gap-7 md:gap-12 max-w-6xl mx-auto w-full">
  <img src={p.image} alt={p.name} className="rounded-[32px] w-full h-80 sm:h-[480px] object-cover"/>
  <div><p className="uppercase tracking-widest text-xs text-gray-500">{p.category}</p>
   <h1 className="text-3xl sm:text-5xl font-serif mt-2 leading-tight">{p.name}</h1>
   <p className="text-3xl font-bold mt-5">₹{p.price}{p.compareAt&&<span className="line-through text-gray-400 text-xl ml-3">₹{p.compareAt}</span>}</p>
   <p className="text-gray-600 mt-5 leading-relaxed">{p.description}</p>
   <ul className="mt-6 space-y-2.5 text-gray-700">
    <li>✓ Anti-tarnish finish</li><li>✓ Waterproof — daily wear friendly</li><li>✓ Gift-ready packing</li>
    <li className={p.stock>0?"text-green-700 font-medium":"text-red-600 font-medium"}>{p.stock>0?`In stock (${p.stock})`:"Out of stock"}</li></ul>
   <div className="flex flex-col sm:flex-row gap-3 mt-8">
    <button disabled={p.stock<=0} onClick={()=>addToCart(p)} className="bg-white border-2 border-[#2f4f46] text-[#2f4f46] px-8 py-4 rounded-full min-h-[52px] font-semibold disabled:opacity-50">Add To Cart</button>
    <button disabled={p.stock<=0} onClick={()=>{addToCart(p);navigate("/checkout");}} className="bg-[#2f4f46] text-white px-8 py-4 rounded-full min-h-[52px] font-semibold disabled:opacity-50">Buy Now</button>
   </div></div></div>;
}
