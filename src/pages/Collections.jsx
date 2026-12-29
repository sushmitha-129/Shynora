import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { getAllProducts } from "../services/api";
const categories=["All","Earrings","Bracelets","Chains","Rings","Combo Jewelry","Birthday Gifts","Anniversary Gifts","Bouquets"];
export default function Collections(){
 const {addToCart}=useCart(); const [products,setProducts]=useState([]); const [loading,setLoading]=useState(true);
 const [cat,setCat]=useState("All"); const [added,setAdded]=useState("");
 useEffect(()=>{getAllProducts().then(setProducts).catch(()=>setProducts([])).finally(()=>setLoading(false));},[]);
 const list=cat==="All"?products:products.filter(p=>p.category===cat);
 return <div className="px-4 sm:px-6 md:px-12 py-8 md:py-10 bg-[#faf8f5] min-h-screen max-w-7xl mx-auto w-full">
  <h1 className="text-4xl sm:text-5xl font-serif mb-3">Collections</h1>
  <p className="text-gray-600 mb-6">Anti-tarnish, waterproof jewellery — made for everyday shine</p>
  <div className="flex gap-2.5 mb-8 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap pb-1">
   {categories.map(c=><button key={c} onClick={()=>setCat(c)} className={`px-5 py-2.5 rounded-full shrink-0 min-h-[44px] ${cat===c?"bg-[#2f4f46] text-white":"bg-white shadow-sm"}`}>{c}</button>)}</div>
  {loading?<p>Loading products...</p>:list.length===0?<p>No products in this category yet.</p>:
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">{list.map(p=>
   <div key={p.id} className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-lg transition">
    <Link to={`/product/${p.id}`}><img src={p.image} alt={p.name} className="h-40 sm:h-64 w-full object-cover"/></Link>
    <div className="p-3 sm:p-5"><p className="text-[10px] sm:text-xs uppercase tracking-widest text-gray-500">{p.category}</p>
     <h3 className="font-semibold text-sm sm:text-lg mt-1 leading-snug">{p.name}</h3>
     <p className="mt-1.5"><span className="font-bold">₹{p.price}</span>{p.compareAt&&<span className="line-through text-gray-400 ml-2 text-sm">₹{p.compareAt}</span>}</p>
     {p.stock<=0?<p className="text-red-600 text-sm mt-2">Out of stock</p>:p.stock<=5&&<p className="text-amber-700 text-sm mt-2">Only {p.stock} left</p>}
     <button disabled={p.stock<=0} onClick={()=>{addToCart(p);setAdded(p.id);setTimeout(()=>setAdded(""),1500);}}
      className="mt-3 w-full bg-[#2f4f46] text-white py-3 rounded-full min-h-[44px] text-sm sm:text-base disabled:opacity-50">{added===p.id?"Added ✓":"Add To Cart"}</button>
    </div></div>)}
  </div>}
 </div>;
}
