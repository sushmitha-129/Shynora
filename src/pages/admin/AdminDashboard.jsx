import { useEffect, useState } from "react";
import AdminNavbar from "../../components/admin/AdminNavbar";
import ProductForm from "../../components/admin/ProductForm";
import ProductTable from "../../components/admin/ProductTable";
import { api } from "../../services/api";
const statuses=["placed","payment-pending","confirmed","shipped","delivered","cancelled"];
export default function AdminDashboard(){
 const [refresh,setRefresh]=useState(false); const [orders,setOrders]=useState([]);
 const load=()=>api("/api/admin/orders").then(d=>setOrders(d.orders)).catch(()=>{});
 useEffect(load,[refresh]);
 const update=async(id,patch)=>{await api(`/api/admin/orders/${id}`,{method:"PATCH",body:JSON.stringify(patch)});load();};
 return <div className="bg-[#faf8f5] min-h-screen"><AdminNavbar/><div className="p-6 md:p-10">
 <h1 className="text-5xl font-serif mb-10">Dashboard</h1>
 <div className="grid lg:grid-cols-2 gap-10 items-start"><ProductForm refreshProducts={()=>setRefresh(!refresh)}/><ProductTable refresh={refresh}/></div>
 <h2 className="text-4xl font-serif mt-16 mb-6">Orders ({orders.length})</h2>
 {orders.length===0?<p>No orders yet.</p>:orders.map(o=><div key={o.id} className="bg-white rounded-3xl shadow p-6 mb-4">
  <div className="flex flex-wrap justify-between gap-3"><b>{o.customer?.name} · {o.customer?.phone}</b><span>Total ₹{o.total} · {o.paymentMethod} · payment {o.paymentStatus}</span></div>
  <p className="text-gray-600 mt-2">{o.items.map(i=>`${i.name} × ${i.quantity}`).join(", ")}</p>
  <p className="text-gray-600">{o.customer?.address}, {o.customer?.city} {o.customer?.pincode}</p>
  <div className="flex gap-3 mt-4 flex-wrap"><select value={o.status} onChange={e=>update(o.id,{status:e.target.value})} className="border rounded-full px-4 py-2">{statuses.map(s=><option key={s}>{s}</option>)}</select>
  <button onClick={()=>update(o.id,{paymentStatus:"paid"})} className="bg-[#2f4f46] text-white px-5 py-2 rounded-full">Mark Paid</button></div></div>)}
 </div></div>;
}
