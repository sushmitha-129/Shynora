import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
export default function Checkout(){
 const {cartItems,clearCart}=useCart(); const {user}=useAuth();
 const [form,setForm]=useState({name:"",phone:"",address:"",city:"",pincode:""});
 const [config,setConfig]=useState({}); const [error,setError]=useState(""); const [busy,setBusy]=useState(false); const [done,setDone]=useState(null);
 const subtotal=cartItems.reduce((s,i)=>s+i.price*i.quantity,0); const shipping=subtotal>=999?0:79; const total=subtotal+shipping;
 useEffect(()=>{api("/api/payment/config").then(setConfig).catch(()=>{});},[]);
 if(done) return <div className="p-10 max-w-xl mx-auto text-center"><h1 className="text-4xl font-serif mb-4">Order placed 🎉</h1>
  <p>Order ID: <b>{done.id}</b> · Total ₹{done.total} · Status: {done.status}</p>
  {done.paymentStatus!=="paid"&&<p className="mt-4 text-gray-700">Pay via UPI{config.upiId?<> to <b>{config.upiId}</b></>:" (UPI ID will be shared on WhatsApp)"} and share screenshot{config.whatsapp?<> on <a className="underline" href={`https://wa.me/${config.whatsapp}?text=${encodeURIComponent("Hi Shynora, I placed order "+done.id)}`} target="_blank" rel="noreferrer">WhatsApp</a></>:" on Instagram DM @the.shynora"}.</p>}
  <Link to="/orders" className="inline-block mt-8 bg-[#2f4f46] text-white px-8 py-3 rounded-full">View my orders</Link></div>;
 if(!user) return <div className="p-20 text-center">Please <Link className="underline" to="/login" state={{redirectTo:"/checkout"}}>login</Link> to checkout.</div>;
 if(!cartItems.length) return <div className="p-20 text-center">Cart is empty. <Link className="underline" to="/collections">Shop now</Link></div>;
 const payload=()=>({customer:{...form,email:user.email},items:cartItems.map(i=>({id:i.id,quantity:i.quantity}))});
 const placeUpi=async()=>{setBusy(true);setError("");try{const d=await api("/api/orders",{method:"POST",body:JSON.stringify({...payload(),paymentMethod:"upi"})});clearCart();setDone(d.order);}catch(e){setError(e.message);}setBusy(false);};
 const payRazorpay=async()=>{setBusy(true);setError("");try{
   const d=await api("/api/payment/razorpay/create",{method:"POST",body:JSON.stringify(payload())});
   await new Promise((res,rej)=>{if(window.Razorpay)return res();const s=document.createElement("script");s.src="https://checkout.razorpay.com/v1/checkout.js";s.onload=res;s.onerror=rej;document.body.appendChild(s);});
   const rzp=new window.Razorpay({key:d.keyId,amount:d.amount,currency:"INR",name:"Shynora",description:"Jewellery order",order_id:d.razorpayOrderId,
     prefill:{name:form.name,email:user.email,contact:form.phone},
     handler:async(resp)=>{try{const v=await api("/api/payment/razorpay/verify",{method:"POST",body:JSON.stringify({orderId:d.order.id,...resp})});clearCart();setDone(v.order);}catch(e){setError(e.message);}setBusy(false);},
     modal:{ondismiss:()=>setBusy(false)}});
   rzp.open();
 }catch(e){setError(e.message);setBusy(false);}};
 return <div className="px-6 md:px-12 py-10 max-w-5xl mx-auto"><h1 className="text-5xl font-serif mb-10">Checkout</h1>
 <form onSubmit={e=>e.preventDefault()} className="grid lg:grid-cols-3 gap-10"><div className="lg:col-span-2 bg-white rounded-3xl shadow p-8 space-y-4">
 {error&&<p className="text-red-600">{error}</p>}
 {[["name","Full name"],["phone","Phone / WhatsApp number"],["address","Full address"],["city","City"],["pincode","PIN code"]].map(([k,label])=>
  <input key={k} required placeholder={label} value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})} className="w-full border rounded-xl p-4"/>)}
 </div><aside className="bg-white rounded-3xl shadow p-8 h-fit"><h3 className="text-2xl font-semibold mb-6">Summary</h3>
 {cartItems.map(i=><div key={i.id} className="flex justify-between mb-2"><span>{i.name} × {i.quantity}</span><b>₹{i.price*i.quantity}</b></div>)}
 <div className="flex justify-between mt-4"><span>Shipping</span><b>{shipping===0?"FREE":`₹${shipping}`}</b></div><hr className="my-4"/>
 <div className="flex justify-between text-xl"><span>Total</span><b>₹{total}</b></div>
 {config.razorpayEnabled?<button disabled={busy} onClick={payRazorpay} className="w-full mt-8 bg-[#2f4f46] text-white py-4 rounded-full">{busy?"Opening payment...":`Pay ₹${total} with Razorpay`}</button>
 :<><button disabled={busy} onClick={placeUpi} className="w-full mt-8 bg-[#2f4f46] text-white py-4 rounded-full">{busy?"Placing order...":"Place Order — Pay via UPI"}</button>
 <p className="text-sm text-gray-500 mt-4">Online card payment coming soon. Pay by UPI and confirm on WhatsApp/Instagram.</p></>}
 </aside></form></div>;
}
