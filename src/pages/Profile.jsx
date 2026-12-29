import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AddressBook from "../components/AddressBook";
export default function Profile(){
 const {user,logout}=useAuth(); const navigate=useNavigate();
 if(!user) return <div className="p-10 sm:p-20 text-center">Please <Link className="underline font-semibold" to="/login">login</Link></div>;
 return <div className="px-4 py-8 sm:p-10 max-w-3xl mx-auto w-full min-w-0"><h1 className="text-3xl sm:text-4xl font-serif mb-6">My Profile</h1>
  <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm">
   <div className="flex items-center gap-4"><span className="w-14 h-14 rounded-full bg-[#2f4f46] text-white flex items-center justify-center text-xl font-bold shrink-0">{(user.name||user.email).charAt(0).toUpperCase()}</span>
    <div className="min-w-0"><p className="font-semibold text-lg truncate">{user.name}</p><p className="text-gray-500 truncate">{user.email}</p>
    <p className="text-xs mt-1"><span className="bg-[#e8cfc9] text-[#2f4f46] px-2.5 py-1 rounded-full font-semibold capitalize">{user.role}</span>
    {user.emailVerified&&<span className="bg-green-100 text-green-800 px-2.5 py-1 rounded-full font-semibold ml-2">Email verified ✓</span>}</p></div></div>
   <div className="flex flex-wrap gap-3 mt-7">
    <Link to="/orders" className="bg-[#2f4f46] text-white px-6 py-3.5 rounded-full min-h-[48px] font-semibold">My Orders</Link>
    {user.role==="admin"&&<Link to="/admin" className="bg-[#e8cfc9] text-[#2f4f46] px-6 py-3.5 rounded-full min-h-[48px] font-semibold">Admin Dashboard</Link>}
    <button onClick={()=>{logout();navigate("/");}} className="px-6 py-3.5 rounded-full border min-h-[48px]">Logout</button>
   </div></div>
  <div className="bg-white rounded-3xl p-4 sm:p-8 shadow-sm mt-6 w-full min-w-0">
   <h2 className="text-2xl font-serif mb-1">Saved Addresses</h2>
   <p className="text-sm text-gray-500 mb-5">Used at checkout. Add, edit or delete anytime.</p>
   <AddressBook/>
  </div></div>;
}
