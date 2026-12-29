import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
export default function Cart(){
 const {cartItems,increaseQuantity,decreaseQuantity,removeItem}=useCart();
 const subtotal=cartItems.reduce((s,i)=>s+i.price*i.quantity,0), shipping=subtotal===0?0:(subtotal>=999?0:79);
 return <div className="px-4 sm:px-6 md:px-12 py-8 md:py-10 bg-[#faf8f5] min-h-screen max-w-7xl mx-auto w-full">
  <h1 className="text-4xl sm:text-5xl font-serif mb-8">Shopping Cart</h1>
  {cartItems.length===0?<div className="bg-white rounded-3xl p-8 sm:p-10 text-center shadow-sm"><h2 className="text-2xl sm:text-3xl font-semibold mb-3">Your Cart is Empty</h2>
   <Link to="/collections" className="inline-block mt-2 bg-[#2f4f46] text-white px-7 py-3.5 rounded-full min-h-[48px]">Shop collections</Link></div>:
  <div className="grid lg:grid-cols-3 gap-6 lg:gap-10 items-start"><div className="lg:col-span-2">
   {cartItems.map(item=><div key={item.id} className="bg-white rounded-3xl shadow-sm p-4 sm:p-6 mb-4 flex gap-4">
    <img src={item.image} alt={item.name} className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl object-cover shrink-0"/>
    <div className="flex-1 min-w-0"><h2 className="text-lg sm:text-2xl font-semibold leading-snug">{item.name}</h2><p className="mt-1 text-lg">₹{item.price}</p>
     <div className="flex items-center gap-3 mt-4 flex-wrap">
      <button aria-label="Decrease" onClick={()=>decreaseQuantity(item.id)} className="w-11 h-11 rounded-full bg-gray-200 text-xl">−</button>
      <span className="text-lg font-semibold w-6 text-center">{item.quantity}</span>
      <button aria-label="Increase" onClick={()=>increaseQuantity(item.id)} className="w-11 h-11 rounded-full bg-[#2f4f46] text-white text-xl">+</button>
      <button onClick={()=>removeItem(item.id)} className="text-red-600 ml-1 py-2.5 px-2">Remove</button>
     </div></div>
    <b className="hidden sm:block">₹{item.price*item.quantity}</b></div>)}
  </div>
  <aside className="bg-white rounded-3xl shadow-sm p-5 sm:p-8 lg:sticky lg:top-24"><h3 className="text-2xl font-semibold mb-5">Order Summary</h3>
   <div className="flex justify-between mb-3"><span>Subtotal</span><b>₹{subtotal}</b></div>
   <div className="flex justify-between mb-3"><span>Shipping</span><b>{shipping===0?"FREE":`₹${shipping}`}</b></div>
   <hr className="my-4"/><div className="flex justify-between text-xl"><span>Total</span><b>₹{subtotal+shipping}</b></div>
   <Link to="/checkout" className="block text-center mt-7 bg-[#2f4f46] text-white py-4 rounded-full min-h-[52px] font-semibold">Proceed to Checkout</Link>
   <p className="text-sm text-gray-500 mt-4">Free shipping above ₹999</p></aside></div>}
 </div>;
}
