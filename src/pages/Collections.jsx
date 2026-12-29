import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { getAllProducts } from "../services/api";
const categories=["All","Earrings","Bracelets","Chains","Rings","Combo Jewelry","Birthday Gifts","Anniversary Gifts","Bouquets"];
export default function Collections(){
 const {addToCart}=useCart(); const [products,setProducts]=useState([]); const [loading,setLoading]=useState(true); const [cat,setCat]=useState("All"); const [added,setAdded]=useState("");
 useEffect(()=>{getAllProducts().then(setProducts).catch(()=>setProducts([])).finally(()=>setLoading(false));},[]);
 const list=cat==="All"?products:products.filter(p=>p.category===cat);
 return <div className="px-6 md:px-12 py-10 bg-[#faf8f5] min-h-screen"><h1 className="text-5xl font-serif mb-4">Collections</h1>
 <p className="text-gray-600 mb-8">Anti-tarnish, waterproof jewellery — made for everyday shine ✨</p>
 <div className="flex flex-wrap gap-3 mb-10">{categories.map(c=><button key={c} onClick={()=>setCat(c)} className={`px-5 py-2 rounded-full ${cat===c?"bg-[#2f4f46] text-white":"bg-white"}`}>{c}</button>)}</div>
 {loading?<p>Loading products...</p>:list.length===0?<p>No products in this category yet.</p>:
 <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">{list.map(p=><div key={p.id} className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-lg transition">
  <Link to={`/product/${p.id}`}><img src={p.image} alt={p.name} className="h-64 w-full object-cover"/></Link>
  <div className="p-5"><p className="text-xs uppercase tracking-widest text-gray-500">{p.category}</p><h3 className="font-semibold text-lg mt-1">{p.name}</h3>
  <p className="mt-2"><span className="font-bold">₹{p.price}</span>{p.compareAt&&<span className="line-through text-gray-400 ml-2">₹{p.compareAt}</span>}</p>
  <button onClick={()=>{addToCart(p);setAdded(p.id);}} className="mt-4 w-full bg-[#2f4f46] text-white py-3 rounded-full">{added===p.id?"Added ✓":"Add To Cart"}</button></div></div>)}</div>}
 </div>;
}
