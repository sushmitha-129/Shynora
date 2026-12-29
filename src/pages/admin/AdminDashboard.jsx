import { useCallback, useEffect, useState } from "react";
import AdminNavbar from "../../components/admin/AdminNavbar";
import ProductForm from "../../components/admin/ProductForm";
import OrderTimeline from "../../components/OrderTimeline";
import { api, deleteProduct, statusLabel } from "../../services/api";
const STATUSES=["pending_payment","awaiting_payment","placed","confirmed","dispatched","shipped","out_for_delivery","delivered","cancelled"];
export default function AdminDashboard(){
 const [tab,setTab]=useState("orders"); const [stats,setStats]=useState(null);
 const [orders,setOrders]=useState([]); const [products,setProducts]=useState([]);
 const [editing,setEditing]=useState(null); const [filter,setFilter]=useState("all"); const [msg,setMsg]=useState("");
 const load=useCallback(()=>{
   api("/api/admin/stats").then(d=>setStats(d.stats)).catch(()=>{});
   api("/api/admin/orders").then(d=>setOrders(d.orders)).catch(()=>{});
   api("/api/admin/products").then(d=>setProducts(d.products)).catch(()=>{});
 },[]);
 useEffect(load,[load]);
 const updateOrder=async(id,patch)=>{ setMsg("");
   try{ await api(`/api/admin/orders/${id}`,{method:"PATCH",body:JSON.stringify(patch)}); setMsg("Order updated — customer tracking updated too ✓"); load(); }
   catch(e){ setMsg(e.message); } };
 const remove=async(p)=>{ if(!window.confirm(`Hide "${p.name}" from the store?`)) return;
   await deleteProduct(p.id); if(editing?.id===p.id) setEditing(null); load(); };
 const shown=filter==="all"?orders:orders.filter(o=>o.status===filter);
 const cards=stats?[
  ["Total Orders",stats.orders],["Revenue (paid)",`₹${stats.revenue}`],
  ["Awaiting Payment",stats.awaitingPayment],["Awaiting Amount",`₹${stats.awaitingAmount??0}`],
  ["Customers",stats.customers],["Products Live",stats.products]]:[];
 return <div className="bg-[#faf8f5] min-h-screen"><AdminNavbar/>
  <div className="px-4 sm:px-6 md:p-10 py-6 max-w-7xl mx-auto w-full min-w-0">
   <h1 className="text-3xl sm:text-5xl font-serif mb-6">Dashboard</h1>
   {msg&&<p className="bg-green-50 border border-green-200 text-green-800 rounded-2xl px-4 py-3 mb-5 text-sm">{msg}</p>}
   <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4 mb-8">
    {cards.map(([label,value])=><div key={label} className="bg-white rounded-3xl shadow-sm p-4 sm:p-5">
     <p className="text-xs sm:text-sm text-gray-500">{label}</p><p className="text-xl sm:text-2xl font-bold text-[#2f4f46] mt-1">{value}</p></div>)}
   </div>
   <div className="flex gap-2 mb-6">
    {[["orders",`Orders (${orders.length})`],["products",`Products (${products.length})`]].map(([id,label])=>
     <button key={id} onClick={()=>setTab(id)} className={`px-6 py-3 rounded-full min-h-[48px] font-semibold ${tab===id?"bg-[#2f4f46] text-white":"bg-white shadow-sm"}`}>{label}</button>)}
   </div>
   {tab==="orders"&&<>
    <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 pb-1 mb-5">
     {["all",...STATUSES].map(s=><button key={s} onClick={()=>setFilter(s)}
      className={`px-4 py-2.5 rounded-full shrink-0 min-h-[44px] text-sm ${filter===s?"bg-[#2f4f46] text-white":"bg-white shadow-sm"}`}>{s==="all"?"All":statusLabel(s)}</button>)}
    </div>
    {shown.length===0?<p className="bg-white rounded-3xl p-8 text-center shadow-sm">No orders here yet.</p>:
    shown.map(o=><article key={o.id} className="bg-white rounded-3xl shadow-sm p-5 sm:p-6 mb-4">
     <div className="flex flex-wrap justify-between gap-2">
      <div><b>Order {String(o.id).slice(0,8).toUpperCase()}</b>
       <p className="text-xs text-gray-500">{o.createdAt?new Date(o.createdAt).toLocaleString("en-IN"):""}</p></div>
      <span className={`px-3.5 py-1.5 rounded-full text-xs font-semibold h-fit ${["pending_payment","awaiting_payment"].includes(o.status)?"bg-amber-100 text-amber-800":o.status==="delivered"?"bg-green-100 text-green-800":o.status==="cancelled"?"bg-red-100 text-red-700":"bg-[#e8cfc9] text-[#2f4f46]"}`}>{statusLabel(o.status)}</span>
     </div>
     <div className="grid md:grid-cols-2 gap-4 mt-4 text-sm">
      <div>
       <p><b>{o.customer?.name}</b> · {o.customer?.phone}</p>
       <p className="text-gray-600">{o.customer?.email}</p>
       <p className="text-gray-600 mt-1 break-words">{o.customer?.address}, {o.customer?.city}, {o.customer?.state} {o.customer?.pincode}{o.customer?.type?` (${o.customer.type})`:""}</p>
       <p className="mt-2">Payment: <b>{o.paymentMethod==="razorpay"?"Razorpay UPI":o.paymentMethod==="manual"?"WhatsApp/Instagram":o.paymentMethod}</b> · {o.paymentStatus} · Total <b>₹{o.total}</b></p>
      </div>
      <div className="space-y-2">{o.items.map((i,idx)=><div key={idx} className="flex gap-3 items-center">
       {i.image&&<img src={i.image} alt="" className="w-11 h-11 rounded-lg object-cover shrink-0"/>}
       <span className="flex-1">{i.name} × {i.quantity}</span><b>₹{i.price*i.quantity}</b></div>)}</div>
     </div>
     <div className="flex flex-wrap gap-3 mt-5 items-center">
      <label className="text-sm font-medium">Status
       <select value={o.status} onChange={e=>updateOrder(o.id,{status:e.target.value})}
        className="ml-2 border border-[#e3d5cf] rounded-full px-4 py-2.5 min-h-[44px] bg-white">
        {STATUSES.map(s=><option key={s} value={s}>{statusLabel(s)}</option>)}</select></label>
      {o.paymentStatus!=="paid"&&<button onClick={()=>updateOrder(o.id,{paymentStatus:"paid"})}
       className="bg-[#2f4f46] text-white px-5 py-2.5 rounded-full min-h-[44px] font-semibold">Mark Paid & Confirm</button>}
      {o.customer?.phone&&<a href={`https://wa.me/91${String(o.customer.phone).replace(/\D/g,"").slice(-10)}`} target="_blank" rel="noreferrer"
       className="px-5 py-2.5 rounded-full border min-h-[44px] inline-flex items-center">WhatsApp Customer</a>}
     </div>
     <details className="mt-4"><summary className="text-sm text-[#2f4f46] font-medium cursor-pointer py-2">Customer tracking preview</summary>
      <div className="bg-[#f8f3ef] rounded-3xl p-5 mt-2"><OrderTimeline order={o}/></div></details>
    </article>)}
   </>}
   {tab==="products"&&<div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start w-full min-w-0">
    <ProductForm key={editing?.id||"new"} editing={editing} onSaved={()=>{load();}} onCancel={()=>setEditing(null)}/>
    <div className="bg-white rounded-3xl shadow-sm p-4 sm:p-8 w-full min-w-0 overflow-hidden">
     <h2 className="text-2xl sm:text-3xl font-semibold mb-6">All Products</h2>
     {products.length===0?<p>No products yet.</p>:<div className="space-y-3">
      {products.map(p=><div key={p.id} className={`flex gap-3 items-center border border-[#f0e2dc] rounded-2xl p-3 ${p.isActive===false?"opacity-50":""}`}>
       <img src={p.image} alt="" className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl object-cover shrink-0"/>
       <div className="flex-1 min-w-0"><p className="font-semibold leading-snug truncate">{p.name}</p>
        <p className="text-sm text-gray-500">{p.category} · ₹{p.price} · stock {p.stock}{p.isActive===false?" · hidden":""}{p.featured?" · featured":""}</p></div>
       <button onClick={()=>{setEditing(p);window.scrollTo({top:0,behavior:"smooth"});}} className="text-[#2f4f46] font-semibold px-3 py-2.5 min-h-[44px]">Edit</button>
       {p.isActive!==false&&<button onClick={()=>remove(p)} className="text-red-600 font-medium px-2 py-2.5 min-h-[44px]">Hide</button>}
      </div>)}
     </div>}
    </div>
   </div>}
  </div></div>;
}
