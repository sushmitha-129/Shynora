import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { api, statusLabel } from "../services/api";
import { inputCls } from "../components/AuthLayout";
import { openRazorpay } from "../services/razorpay";


export default function Checkout(){
 const {cartItems,clearCart}=useCart(); const {user}=useAuth();
 const [form,setForm]=useState({name:"",phone:"",address:"",city:"",pincode:""});
 const [config,setConfig]=useState({}); const [method,setMethod]=useState("cod");
 const [error,setError]=useState(""); const [busy,setBusy]=useState(false); const [done,setDone]=useState(null);
 const subtotal=cartItems.reduce((s,i)=>s+i.price*i.quantity,0), shipping=subtotal>=999?0:79, total=subtotal+shipping;
 useEffect(()=>{ api("/api/payment/config").then(c=>{setConfig(c); setMethod(c.razorpayEnabled?"razorpay":"cod");}).catch(()=>{}); },[]);
 useEffect(()=>{ if(user&&!form.name) setForm(f=>({...f,name:user.name||""})); },[user]); // eslint-disable-line
 if(done){
  const confirmed=["confirmed","dispatched","shipped","out_for_delivery","delivered"].includes(done.status);
  return <div className="px-4 py-10 max-w-xl mx-auto text-center w-full">
   <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center text-2xl mb-4 ${confirmed?"bg-[#2f4f46] text-white":"bg-amber-100 text-amber-700"}`}>{confirmed?"✓":"!"}</div>
   <h1 className="text-3xl sm:text-4xl font-serif mb-3">{done.paymentStatus==="paid"?"Payment successful — order confirmed":done.paymentMethod==="cod"?"Order confirmed — pay on delivery":"Order reserved — awaiting payment"}</h1>
   <p className="text-gray-600">Order ID: <b>{String(done.id).slice(0,8).toUpperCase()}</b> · Total ₹{done.total} · {statusLabel(done.status)}</p>
   {!confirmed&&<div className="bg-amber-50 border border-amber-200 rounded-3xl p-5 mt-6 text-left text-sm text-amber-900">
     <p className="font-semibold mb-2">This order is NOT confirmed yet.</p>
     {config.upiId?<p>Pay <b>₹{done.total}</b> via UPI to <b>{config.upiId}</b>, then share the screenshot{config.whatsapp?<> on <a className="underline font-semibold" href={`https://wa.me/${config.whatsapp}?text=${encodeURIComponent("Hi Shynora, I paid for order "+String(done.id).slice(0,8).toUpperCase())}`} target="_blank" rel="noreferrer">WhatsApp</a></>:" on Instagram DM @the.shynora"}. We confirm your order once payment is verified.</p>
     :<p>Online payment setup is pending on our side. Please message us on Instagram <b>@the.shynora</b>{config.whatsapp?<> or <a className="underline font-semibold" href={`https://wa.me/${config.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp</a></>:""} with your order ID and we'll share payment details. Your items stay reserved meanwhile.</p>}
    </div>}
   {done.paymentMethod==="cod"&&<p className="mt-4 text-gray-600">Keep ₹{done.total} ready — pay by cash/UPI when your order arrives.</p>}
   <Link to="/orders" className="inline-block mt-8 bg-[#2f4f46] text-white px-8 py-4 rounded-full min-h-[52px]">Track my order</Link></div>;
 }
 if(!user) return <div className="p-10 sm:p-20 text-center">Please <Link className="underline font-semibold" to="/login" state={{redirectTo:"/checkout"}}>login</Link> to checkout.</div>;
 if(!cartItems.length) return <div className="p-10 sm:p-20 text-center">Cart is empty. <Link className="underline font-semibold" to="/collections">Shop now</Link></div>;
 const payload=()=>({customer:{...form,email:user.email},items:cartItems.map(i=>({id:i.id,quantity:i.quantity}))});
 const submit=async(e)=>{ e.preventDefault(); setBusy(true); setError("");
  try{
   if(method==="razorpay"){
     const d=await api("/api/payment/razorpay/create",{method:"POST",body:JSON.stringify(payload())});
     await openRazorpay(d,user,form,(order)=>{clearCart();setDone(order);setBusy(false);},(msg)=>{setError(msg);setBusy(false);});
   } else {
     const d=await api("/api/orders",{method:"POST",body:JSON.stringify({...payload(),paymentMethod:method})});
     clearCart(); setDone(d.order); setBusy(false);
   }
  }catch(err){ setError(err.message); setBusy(false); } };
 const methods=[
  {id:"razorpay",title:"Pay Online (Razorpay)",desc:config.razorpayEnabled?"UPI, cards, netbanking — instant confirmation":"Coming soon — not enabled yet",disabled:!config.razorpayEnabled},
  {id:"upi",title:"UPI Transfer",desc:config.upiId?`Pay to ${config.upiId} and share screenshot`:"Order reserved; payment details shared on Instagram/WhatsApp",disabled:false},
  {id:"cod",title:"Cash on Delivery",desc:"Pay cash/UPI when your order arrives",disabled:false},
 ];
 return <div className="px-4 sm:px-6 md:px-12 py-8 md:py-10 max-w-5xl mx-auto w-full">
  <h1 className="text-4xl sm:text-5xl font-serif mb-8">Checkout</h1>
  <form onSubmit={submit} className="grid lg:grid-cols-3 gap-6 lg:gap-10 items-start">
   <div className="lg:col-span-2 space-y-6">
    <section className="bg-white rounded-3xl shadow-sm p-5 sm:p-8">
     <h2 className="text-xl font-semibold mb-5">Delivery Address</h2>
     {error&&<p role="alert" className="bg-red-50 border border-red-200 text-red-700 rounded-2xl px-4 py-3 mb-5 text-sm">{error}</p>}
     <div className="grid sm:grid-cols-2 gap-4">
      <input required placeholder="Full name" autoComplete="name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className={inputCls}/>
      <input required placeholder="Phone / WhatsApp (10 digits)" inputMode="numeric" autoComplete="tel" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} className={inputCls}/>
      <input required placeholder="Full address (house, street, area)" autoComplete="street-address" value={form.address} onChange={e=>setForm({...form,address:e.target.value})} className={`${inputCls} sm:col-span-2`}/>
      <input required placeholder="City" autoComplete="address-level2" value={form.city} onChange={e=>setForm({...form,city:e.target.value})} className={inputCls}/>
      <input required placeholder="PIN code (6 digits)" inputMode="numeric" autoComplete="postal-code" value={form.pincode} onChange={e=>setForm({...form,pincode:e.target.value})} className={inputCls}/>
     </div></section>
    <section className="bg-white rounded-3xl shadow-sm p-5 sm:p-8">
     <h2 className="text-xl font-semibold mb-5">Payment Method</h2>
     <div className="space-y-3">{methods.map(m=>
      <label key={m.id} className={`flex gap-3 items-start border rounded-2xl p-4 min-h-[64px] ${m.disabled?"opacity-50":method===m.id?"border-[#2f4f46] ring-2 ring-[#2f4f46]/20 bg-[#f8f3ef] cursor-pointer":"border-[#e3d5cf] cursor-pointer"}`}>
       <input type="radio" name="payment" disabled={m.disabled} checked={method===m.id} onChange={()=>setMethod(m.id)} className="mt-1 w-5 h-5 accent-[#2f4f46]"/>
       <span><span className="font-semibold block">{m.title}</span><span className="text-sm text-gray-500">{m.desc}</span></span>
      </label>)}</div>
     <p className="text-sm text-gray-500 mt-4">UPI orders confirm only after we verify your payment — no auto-confirmation.</p>
    </section>
   </div>
   <aside className="bg-white rounded-3xl shadow-sm p-5 sm:p-8 lg:sticky lg:top-24">
    <h3 className="text-2xl font-semibold mb-5">Summary</h3>
    {cartItems.map(i=><div key={i.id} className="flex justify-between gap-3 mb-2 text-sm sm:text-base"><span>{i.name} × {i.quantity}</span><b>₹{i.price*i.quantity}</b></div>)}
    <div className="flex justify-between mt-4"><span>Shipping</span><b>{shipping===0?"FREE":`₹${shipping}`}</b></div>
    <hr className="my-4"/><div className="flex justify-between text-xl"><span>Total</span><b>₹{total}</b></div>
    <button disabled={busy} className="w-full mt-7 bg-[#2f4f46] text-white py-4 rounded-full min-h-[52px] font-semibold disabled:opacity-60">
     {busy?"Please wait...":method==="razorpay"?`Pay ₹${total} with Razorpay`:method==="cod"?"Place Order — Cash on Delivery":`Reserve Order — Pay ₹${total} via UPI`}</button>
    <p className="text-sm text-gray-500 mt-4">Free shipping above ₹999 · Prices verified on server</p>
   </aside>
  </form></div>;
}
