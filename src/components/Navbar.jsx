import { Link, useNavigate } from "react-router-dom";
import { FiShoppingBag } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
export default function Navbar(){
 const {user,logout}=useAuth(); const {cartItems}=useCart(); const navigate=useNavigate();
 const count=cartItems.reduce((s,i)=>s+i.quantity,0);
 return <nav className="flex flex-wrap justify-between items-center gap-4 px-6 md:px-12 py-6">
 <Link to="/"><h1 className="text-3xl font-serif font-semibold">SHYNORA</h1></Link>
 <div className="flex gap-6 text-sm"><Link to="/">Home</Link><Link to="/collections">Collections</Link><Link to="/orders">My Orders</Link>
 <a href="https://instagram.com/the.shynora" target="_blank" rel="noreferrer">Instagram</a></div>
 <div className="flex items-center gap-5">
 {user?<><Link to="/profile" className="w-11 h-11 rounded-full bg-[#2f4f46] text-white flex items-center justify-center font-bold">{(user.name||user.email).charAt(0).toUpperCase()}</Link>
 <button onClick={()=>{logout();navigate("/");}} className="text-sm">Logout</button></>
 :<><Link to="/login" className="text-sm">Login</Link><Link to="/signup" className="bg-[#2f4f46] text-white px-5 py-3 rounded-full">Sign Up</Link></>}
 <Link to="/cart" className="relative"><FiShoppingBag size={22}/>{count>0&&<span className="absolute -top-2 -right-3 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">{count}</span>}</Link>
 </div></nav>;
}
