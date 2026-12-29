import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getProduct } from "../services/api";
import { useCart } from "../context/CartContext";
export default function ProductDetails(){
 const {id}=useParams(); const [p,setP]=useState(null); const [err,setErr]=useState(""); const {addToCart}=useCart(); const navigate=useNavigate();
 useEffect(()=>{getProduct(id).then(setP).catch(e=>setErr(e.message));},[id]);
 if(err) return <div className="p-20 text-center">{err} <Link to="/collections" className="underline">Back to collections</Link></div>;
 if(!p) return <div className="p-20 text-center">Loading...</div>;
 return <div className="px-6 md:px-12 py-12 grid md:grid-cols-2 gap-12 max-w-6xl mx-auto"><img src={p.image} alt={p.name} className="rounded-[40px] w-full object-cover"/>
 <div><p className="uppercase tracking-widest text-xs text-gray-500">{p.category}</p><h1 className="text-5xl font-serif mt-2">{p.name}</h1>
 <p className="text-3xl font-bold mt-6">₹{p.price}{p.compareAt&&<span className="line-through text-gray-400 text-xl ml-3">₹{p.compareAt}</span>}</p>
 <p className="text-gray-600 mt-6 leading-relaxed">{p.description}</p>
 <ul className="mt-6 space-y-2 text-gray-700"><li>✨ Anti-tarnish finish</li><li>💧 Waterproof — daily wear friendly</li><li>🎁 Gift-ready packing</li><li>{p.stock>0?`In stock (${p.stock})`:"Out of stock"}</li></ul>
 <button disabled={p.stock<=0} onClick={()=>{addToCart(p);navigate("/cart");}} className="mt-8 bg-[#2f4f46] text-white px-10 py-4 rounded-full disabled:opacity-50">Add To Cart</button></div></div>;
}
