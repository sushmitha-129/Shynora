import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getAllProducts } from "../services/api";
import { useCart } from "../context/CartContext";
export default function NewArrivals(){
 const [products,setProducts]=useState([]); const {addToCart}=useCart(); const navigate=useNavigate();
 useEffect(()=>{getAllProducts().then(d=>setProducts(d.filter(p=>p.featured).slice(0,4))).catch(()=>{});},[]);
 if(!products.length) return null;
 return <section className="px-6 md:px-12 py-10"><div className="flex justify-between mb-8"><h2 className="text-4xl font-serif">New Arrivals</h2><Link to="/collections">View All →</Link></div>
 <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-6">{products.map(p=><div key={p.id} className="bg-white rounded-3xl overflow-hidden hover:shadow-lg transition">
 <Link to={`/product/${p.id}`}><img src={p.image} alt={p.name} className="h-72 w-full object-cover"/></Link>
 <div className="p-4"><h3 className="font-medium">{p.name}</h3><p className="font-semibold mt-2">₹{p.price}{p.compareAt&&<span className="line-through text-gray-400 ml-2 font-normal">₹{p.compareAt}</span>}</p>
 <button onClick={()=>{addToCart(p);navigate("/cart");}} className="mt-4 w-full bg-[#2f4f46] text-white py-3 rounded-full">Add To Cart</button></div></div>)}</div></section>;
}
