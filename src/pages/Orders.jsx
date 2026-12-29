import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
export default function Orders(){
 const [orders,setOrders]=useState(null);
 useEffect(()=>{api("/api/orders/mine").then(d=>setOrders(d.orders)).catch(()=>setOrders([]));},[]);
 return <div className="px-6 md:px-12 py-10 max-w-4xl mx-auto"><h1 className="text-5xl font-serif mb-10">My Orders</h1>
 {orders===null?<p>Loading...</p>:orders.length===0?<p>No orders yet. <Link className="underline" to="/collections">Shop now</Link></p>:
 orders.map(o=><div key={o.id} className="bg-white rounded-3xl shadow p-6 mb-6"><div className="flex justify-between flex-wrap gap-2"><b>Order {String(o.id).slice(0,8)}</b><span className="capitalize">{o.status} · payment {o.paymentStatus}</span></div>
 <p className="text-gray-600 mt-2">{o.items.map(i=>`${i.name} × ${i.quantity}`).join(", ")}</p><p className="mt-2 font-bold">Total ₹{o.total}</p></div>)}</div>;
}
