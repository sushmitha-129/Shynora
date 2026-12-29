import { api } from "./api";
export async function openRazorpay(data, user, form, onDone, onError) {
  await new Promise((res,rej)=>{ if(window.Razorpay) return res();
    const s=document.createElement("script"); s.src="https://checkout.razorpay.com/v1/checkout.js"; s.onload=res; s.onerror=rej; document.body.appendChild(s); });
  const rzp=new window.Razorpay({ key:data.keyId, amount:data.amount, currency:"INR", name:"Shynora",
    description:"Jewellery order", order_id:data.razorpayOrderId, theme:{color:"#2f4f46"},
    prefill:{name:form.name,email:user.email,contact:form.phone},
    handler:async(resp)=>{ try{ const v=await api("/api/payment/razorpay/verify",{method:"POST",body:JSON.stringify({orderId:data.order.id,...resp})}); onDone(v.order); }
      catch(e){ onError(e.message+" Your order stays payment-pending; retry from My Orders."); } },
    modal:{ ondismiss:()=>onError("Payment window closed. Your order is reserved as payment-pending — pay anytime from My Orders.") } });
  rzp.open();
}
