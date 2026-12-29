import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
export default function Cart(){
 const {cartItems,increaseQuantity,decreaseQuantity,removeItem}=useCart();
 const subtotal=cartItems.reduce((s,i)=>s+i.price*i.quantity,0); const shipping=subtotal===0?0:(subtotal>=999?0:79);
 return <div className="px-6 md:px-12 py-10 bg-[#faf8f5] min-h-screen"><h1 className="text-5xl font-serif mb-10">Shopping Cart</h1>
 {cartItems.length===0?<div className="bg-white rounded-3xl p-10 text-center shadow"><h2 className="text-3xl font-semibold mb-3">Your Cart is Empty</h2><Link to="/collections" className="underline">Shop collections</Link></div>:
 <div className="grid lg:grid-cols-3 gap-10"><div className="lg:col-span-2">{cartItems.map(item=><div key={item.id} className="bg-white rounded-3xl shadow p-6 mb-6 flex gap-6">
  <img src={item.image} alt={item.name} className="w-32 h-32 rounded-2xl object-cover"/><div className="flex-1"><h2 className="text-2xl font-semibold">{item.name}</h2><p className="mt-2 text-lg">₹{item.price}</p>
  <div className="flex items-center gap-4 mt-5"><button onClick={()=>decreaseQuantity(item.id)} className="w-10 h-10 rounded-full bg-gray-200 text-xl">−</button><span className="text-xl font-semibold">{item.quantity}</span>
  <button onClick={()=>increaseQuantity(item.id)} className="w-10 h-10 rounded-full bg-[#2f4f46] text-white text-xl">+</button>
  <button onClick={()=>removeItem(item.id)} className="text-red-600 ml-4">Remove</button></div></div></div>)}</div>
 <aside className="bg-white rounded-3xl shadow p-8 h-fit"><h3 className="text-2xl font-semibold mb-6">Order Summary</h3>
 <div className="flex justify-between mb-3"><span>Subtotal</span><b>₹{subtotal}</b></div><div className="flex justify-between mb-3"><span>Shipping</span><b>{shipping===0?"FREE":`₹${shipping}`}</b></div>
 <hr className="my-4"/><div className="flex justify-between text-xl"><span>Total</span><b>₹{subtotal+shipping}</b></div>
 <Link to="/checkout" className="block text-center mt-8 bg-[#2f4f46] text-white py-4 rounded-full">Proceed to Checkout</Link>
 <p className="text-sm text-gray-500 mt-4">Free shipping above ₹999</p></aside></div>}</div>;
}
