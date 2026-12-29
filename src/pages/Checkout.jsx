import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { api, statusLabel } from "../services/api";
import { openRazorpay } from "../services/razorpay";
import AddressBook, { formatAddress } from "../components/AddressBook";

const fmtDate=d=>d.toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short"});

export default function Checkout(){
 const {cartItems,clearCart}=useCart(); const {user}=useAuth();
 const [address,setAddress]=useState(null);
 const [config,setConfig]=useState({}); const [method,setMethod]=useState("manual");
 const [error,setError]=useState(""); const [busy,setBusy]=useState(false); const [done,setDone]=useState(null);
 const subtotal=cartItems.reduce((s,i)=>s+i.price*i.quantity,0);
 const mrp=cartItems.reduce((s,i)=>s+(i.compareAt||i.price)*i.quantity,0);
 const shipping=subtotal>=999?0:79, total=subtotal+shipping;
 const [eta]=useState(()=>({start:new Date(Date.now()+4*864e5),end:new Date(Date.now()+6*864e5)})); const etaStart=eta.start, etaEnd=eta.end;
 useEffect(()=>{ api("/api/payment/config").then(c=>{setConfig(c); setMethod(c.razorpayEnabled?"razorpay":"manual");}).catch(()=>{}); },[]);

 if(done){
  const confirmed=["confirmed","dispatched","shipped","out_for_delivery","delivered"].includes(done.status);
  const oid=String(done.id).slice(0,8).toUpperCase();
  const waText=encodeURIComponent(`Hi Shynora! I placed order ${oid} (₹${done.total}). Please share UPI payment details to confirm my order.`);
  return <div className="px-4 py-10 max-w-xl mx-auto text-center w-full min-w-0">
   <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center text-2xl mb-4 ${confirmed?"bg-[#2f4f46] text-white":"bg-amber-100 text-amber-700"}`}>{confirmed?"✓":"!"}</div>
   <h1 className="text-3xl sm:text-4xl font-serif mb-3">{done.paymentStatus==="paid"?"Payment successful — order confirmed":"Order reserved — awaiting payment"}</h1>
   <p className="text-gray-600">Order ID: <b>{oid}</b> · Total ₹{done.total} · {statusLabel(done.status)}</p>
   {!confirmed&&<div className="bg-amber-50 border border-amber-200 rounded-3xl p-5 mt-6 text-left text-sm text-amber-900">
     <p className="font-semibold mb-2">This order is NOT confirmed yet.</p>
     <p>Message us to pay{config.upiId?<> ₹{done.total} via UPI to <b>{config.upiId}</b> and share the screenshot</>:" and get UPI payment details"}. We confirm your order once payment is verified.</p>
     <div className="flex flex-col sm:flex-row gap-3 mt-4">
      {config.whatsapp&&<a className="flex-1 text-center bg-[#2f4f46] text-white px-5 py-3.5 rounded-full min-h-[52px] font-semibold"
        href={`https://wa.me/${config.whatsapp}?text=${waText}`} target="_blank" rel="noreferrer">Confirm on WhatsApp</a>}
      <a className="flex-1 text-center bg-white border border-[#2f4f46] text-[#2f4f46] px-5 py-3.5 rounded-full min-h-[52px] font-semibold"
        href="https://www.instagram.com/the.shynora/" target="_blank" rel="noreferrer">DM on Instagram</a>
     </div>
     <p className="mt-3 text-xs">Mention order ID <b>{oid}</b> and total <b>₹{done.total}</b> in your message.</p>
    </div>}
   <Link to="/orders" className="inline-block mt-8 bg-[#2f4f46] text-white px-8 py-4 rounded-full min-h-[52px]">Track my order</Link></div>;
 }
 if(!user) return <div className="p-10 sm:p-20 text-center">Please <Link className="underline font-semibold" to="/login" state={{redirectTo:"/checkout"}}>login</Link> to checkout.</div>;
 if(!cartItems.length) return <div className="p-10 sm:p-20 text-center">Cart is empty. <Link className="underline font-semibold" to="/collections">Shop now</Link></div>;

 const payload=()=>({customer:{name:address.fullName,phone:address.phone,email:user.email,
   house:address.house,street:address.street,landmark:address.landmark||"",city:address.city,state:address.state,
   pincode:address.pincode,type:address.type||"Home",address:formatAddress(address)},
   items:cartItems.map(i=>({id:i.id,quantity:i.quantity}))});
 const submit=async(e)=>{ e.preventDefault(); setError("");
  if(!address){ setError("Please add and select a delivery address first."); window.scrollTo({top:0,behavior:"smooth"}); return; }
  setBusy(true);
  try{
   if(method==="razorpay"){
     const d=await api("/api/payment/razorpay/create",{method:"POST",body:JSON.stringify(payload())});
     await openRazorpay(d,user,payload().customer,(order)=>{clearCart();setDone(order);setBusy(false);},(msg)=>{setError(msg);setBusy(false);});
   } else {
     const d=await api("/api/orders",{method:"POST",body:JSON.stringify({...payload(),paymentMethod:"manual"})});
     clearCart(); setDone(d.order); setBusy(false);
   }
  }catch(err){ setError(err.message); setBusy(false); } };

 const methods=[
  {id:"razorpay",title:"Pay Online — UPI via Razorpay",desc:config.razorpayEnabled?"UPI, cards, netbanking — instant confirmation":"Coming soon — not enabled yet",disabled:!config.razorpayEnabled},
  {id:"manual",title:"Confirm via WhatsApp / Instagram",desc:"Place the order, then message us to pay by UPI. Confirmed after payment is verified.",disabled:false},
 ];
 return <div className="px-4 sm:px-6 md:px-12 py-8 md:py-10 max-w-6xl mx-auto w-full min-w-0">
  <h1 className="text-4xl sm:text-5xl font-serif mb-2">Checkout</h1>
  <p className="text-gray-500 mb-8">Delivery by <b className="text-[#2f4f46]">{fmtDate(etaStart)} – {fmtDate(etaEnd)}</b></p>
  <form onSubmit={submit} className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-10 items-start w-full min-w-0">
   <div className="lg:col-span-2 space-y-6 min-w-0">
    <section className="bg-white rounded-3xl shadow-sm p-4 sm:p-8 w-full min-w-0">
     <h2 className="text-xl font-semibold mb-1">1. Delivery Address</h2>
     <p className="text-sm text-gray-500 mb-5">Choose a saved address, use your current location, or add a new one.</p>
     {error&&<p role="alert" className="bg-red-50 border border-red-200 text-red-700 rounded-2xl px-4 py-3 mb-5 text-sm">{error}</p>}
     <AddressBook compact selectedId={address?.id} onSelect={setAddress}/>
    </section>
    <section className="bg-white rounded-3xl shadow-sm p-4 sm:p-8 w-full min-w-0">
     <h2 className="text-xl font-semibold mb-5">2. Payment Method</h2>
     <div className="space-y-3">{methods.map(m=>
      <label key={m.id} className={`flex gap-3 items-start border rounded-2xl p-4 min-h-[64px] ${m.disabled?"opacity-50":method===m.id?"border-[#2f4f46] ring-2 ring-[#2f4f46]/20 bg-[#f8f3ef] cursor-pointer":"border-[#e3d5cf] cursor-pointer"}`}>
       <input type="radio" name="payment" disabled={m.disabled} checked={method===m.id} onChange={()=>setMethod(m.id)} className="mt-1 w-5 h-5 accent-[#2f4f46] shrink-0"/>
       <span className="min-w-0"><span className="font-semibold block">{m.title}</span><span className="text-sm text-gray-500">{m.desc}</span></span>
      </label>)}</div>
     <p className="text-sm text-gray-500 mt-4">No Cash on Delivery. Orders confirm only after payment is verified — no auto-confirmation.</p>
    </section>
   </div>
   <aside className="bg-white rounded-3xl shadow-sm p-4 sm:p-8 lg:sticky lg:top-24 w-full min-w-0">
    <h3 className="text-2xl font-semibold mb-5">Order Summary</h3>
    {cartItems.map(i=><div key={i.id} className="flex gap-3 items-center mb-3">
      {i.image&&<img src={i.image} alt="" className="w-12 h-12 rounded-xl object-cover shrink-0"/>}
      <span className="flex-1 min-w-0 text-sm"><span className="block leading-snug">{i.name}</span>
       <span className="text-gray-500">Qty {i.quantity}</span></span>
      <b className="shrink-0">₹{i.price*i.quantity}</b></div>)}
    <div className="border-t border-[#f0e2dc] mt-4 pt-4 space-y-2 text-sm sm:text-base">
     <div className="flex justify-between"><span>Price ({cartItems.reduce((s,i)=>s+i.quantity,0)} items)</span><span>₹{mrp}</span></div>
     {mrp>subtotal&&<div className="flex justify-between text-green-700"><span>Discount</span><span>− ₹{mrp-subtotal}</span></div>}
     <div className="flex justify-between"><span>Subtotal</span><span>₹{subtotal}</span></div>
     <div className="flex justify-between"><span>Delivery</span><b>{shipping===0?"FREE":`₹${shipping}`}</b></div>
     <div className="flex justify-between text-sm text-gray-500"><span>Estimated delivery</span><span>{fmtDate(etaStart)} – {fmtDate(etaEnd)}</span></div>
    </div>
    <hr className="my-4"/><div className="flex justify-between text-xl"><span>Total</span><b>₹{total}</b></div>
    {mrp>subtotal&&<p className="text-green-700 text-sm font-medium mt-1">You save ₹{mrp-subtotal} on this order</p>}
    {address&&<p className="text-sm text-gray-500 mt-4 break-words">Deliver to: <b className="text-gray-700">{address.fullName}</b>, {formatAddress(address)}</p>}
    <button disabled={busy} className="w-full mt-6 bg-[#2f4f46] text-white py-4 rounded-full min-h-[52px] font-semibold disabled:opacity-60 px-4">
     {busy?"Please wait...":method==="razorpay"?`Pay ₹${total} with Razorpay`:`Place Order — Confirm on WhatsApp/Instagram`}</button>
    <p className="text-sm text-gray-500 mt-4">Free shipping above ₹999 · Prices verified on server</p>
   </aside>
  </form></div>;
}
