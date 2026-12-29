import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, statusLabel } from "../services/api";
import { useAuth } from "../context/AuthContext";
import OrderTimeline from "../components/OrderTimeline";
import { openRazorpay } from "../services/razorpay";
export default function Orders(){
 const [orders,setOrders]=useState(null); const [config,setConfig]=useState({}); const [msg,setMsg]=useState("");
 const {user}=useAuth();
 const load=()=>api("/api/orders/mine").then(d=>setOrders(d.orders)).catch(()=>setOrders([]));
 useEffect(()=>{ load(); api("/api/payment/config").then(setConfig).catch(()=>{}); },[]);
 const payNow=async(o)=>{ setMsg("");
  try{ const d=await api(`/api/payment/razorpay/retry/${o.id}`,{method:"POST"});
   await openRazorpay(d,user,o.customer||{},()=>load(),(m)=>setMsg(m)); }
  catch(e){ setMsg(e.message); } };
 if(!user) return <div className="p-10 sm:p-20 text-center">Please <Link className="underline font-semibold" to="/login" state={{redirectTo:"/orders"}}>login</Link> to see your orders.</div>;
 return <div className="px-4 sm:px-6 md:px-12 py-8 md:py-10 max-w-4xl mx-auto w-full">
  <h1 className="text-4xl sm:text-5xl font-serif mb-3">My Orders</h1>
  <p className="text-gray-500 mb-8">Track your Shynora orders live, step by step.</p>
  {msg&&<p className="bg-amber-50 border border-amber-200 text-amber-800 rounded-2xl px-4 py-3 mb-5 text-sm">{msg}</p>}
  {orders===null?<p>Loading...</p>:orders.length===0?<p>No orders yet. <Link className="underline font-semibold" to="/collections">Shop now</Link></p>:
  orders.map(o=><article key={o.id} className="bg-white rounded-3xl shadow-sm p-5 sm:p-7 mb-6">
   <div className="flex justify-between flex-wrap gap-2 items-start">
    <div><b>Order {String(o.id).slice(0,8).toUpperCase()}</b>
     <p className="text-xs text-gray-500 mt-0.5">{o.createdAt?new Date(o.createdAt).toLocaleString("en-IN"):""}</p></div>
    <span className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${o.status==="delivered"?"bg-green-100 text-green-800":o.status==="cancelled"?"bg-red-100 text-red-700":["pending_payment","awaiting_payment"].includes(o.status)?"bg-amber-100 text-amber-800":"bg-[#e8cfc9] text-[#2f4f46]"}`}>{statusLabel(o.status)}</span>
   </div>
   <div className="mt-4 space-y-3">{o.items.map((i,idx)=><div key={idx} className="flex gap-3 items-center">
     {i.image&&<img src={i.image} alt="" className="w-14 h-14 rounded-xl object-cover shrink-0"/>}
     <div className="flex-1 min-w-0"><p className="font-medium leading-snug">{i.name}</p><p className="text-sm text-gray-500">Qty {i.quantity}</p></div>
     <b>₹{i.price*i.quantity}</b></div>)}</div>
   <div className="flex flex-wrap justify-between gap-2 mt-4 pt-4 border-t border-[#f0e2dc] text-sm">
    <span>Payment: <b>{o.paymentMethod==="razorpay"?"Razorpay UPI":o.paymentMethod==="manual"?"WhatsApp/Instagram":o.paymentMethod}</b> · {o.paymentStatus}</span>
    <span>Total <b className="text-base">₹{o.total}</b>{o.shipping?` (incl. ₹${o.shipping} shipping)`:" (free shipping)"}</span>
   </div>
   {o.customer?.address&&<p className="text-sm text-gray-500 mt-2">Deliver to: {o.customer.name}, {o.customer.address}, {o.customer.city}, {o.customer.state} {o.customer.pincode}</p>}
   {["pending_payment","awaiting_payment"].includes(o.status)&&<div className="mt-4 flex flex-wrap gap-3">
     {config.razorpayEnabled&&<button onClick={()=>payNow(o)} className="bg-[#2f4f46] text-white px-6 py-3 rounded-full min-h-[48px] font-semibold">Pay ₹{o.total} Now</button>}
     {config.upiId&&<p className="text-sm self-center">or pay UPI to <b>{config.upiId}</b> & share screenshot{config.whatsapp?<> on <a className="underline font-semibold" href={`https://wa.me/${config.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp</a></>:" on Instagram"}</p>}
    </div>}
   <div className="mt-6 bg-[#f8f3ef] rounded-3xl p-5"><h3 className="font-semibold mb-4">Track Order</h3><OrderTimeline order={o}/></div>
  </article>)}
 </div>;
}
