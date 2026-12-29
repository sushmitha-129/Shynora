import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getAllProducts } from "../services/api";
import { useCart } from "../context/CartContext";
export default function NewArrivals(){
 const [products,setProducts]=useState([]); const {addToCart}=useCart(); const navigate=useNavigate();
 useEffect(()=>{getAllProducts().then(d=>setProducts(d.filter(p=>p.featured).slice(0,4))).catch(()=>{});},[]);
 if(!products.length) return null;
 return <section className="px-4 sm:px-6 md:px-12 py-8 md:py-10 max-w-7xl mx-auto w-full">
  <div className="flex justify-between items-center mb-6 gap-3"><h2 className="text-3xl sm:text-4xl font-serif">New Arrivals</h2><Link to="/collections" className="py-2 shrink-0">View All →</Link></div>
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">{products.map(p=><div key={p.id} className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-lg transition">
   <Link to={`/product/${p.id}`}><img src={p.image} alt={p.name} className="h-40 sm:h-64 lg:h-72 w-full object-cover"/></Link>
   <div className="p-3 sm:p-4"><h3 className="font-medium text-sm sm:text-base leading-snug">{p.name}</h3>
   <p className="font-semibold mt-1.5">₹{p.price}{p.compareAt&&<span className="line-through text-gray-400 ml-2 font-normal text-sm">₹{p.compareAt}</span>}</p>
   <button onClick={()=>{addToCart(p);navigate("/cart");}} className="mt-3 w-full bg-[#2f4f46] text-white py-3 rounded-full min-h-[44px] text-sm sm:text-base">Add To Cart</button></div></div>)}
  </div></section>;
}
