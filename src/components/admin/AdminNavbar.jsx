import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
export default function AdminNavbar(){
 const {user,logout}=useAuth(); const navigate=useNavigate();
 return <nav className="flex justify-between items-center gap-3 px-4 sm:px-6 md:px-10 py-4 bg-white shadow-sm sticky top-0 z-40">
  <Link to="/admin" className="text-xl sm:text-2xl font-serif">SHYNORA <span className="text-[#2f4f46] font-semibold">Admin</span></Link>
  <div className="flex items-center gap-3">
   <Link to="/" className="text-sm py-2.5 hidden sm:inline">View Store</Link>
   <span className="text-sm text-gray-500 hidden md:inline">{user?.email}</span>
   <button onClick={()=>{logout();navigate("/admin/login");}} className="bg-[#2f4f46] text-white px-5 py-2.5 rounded-full min-h-[44px]">Logout</button>
  </div></nav>;
}
