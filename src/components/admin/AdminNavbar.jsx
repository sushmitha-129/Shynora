import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
export default function AdminNavbar(){const {logout}=useAuth(); const navigate=useNavigate();
 return <nav className="flex justify-between items-center px-10 py-6 bg-white shadow-sm"><Link to="/" className="text-2xl font-serif">SHYNORA Admin</Link>
 <button onClick={()=>{logout();navigate("/admin/login");}} className="bg-[#2f4f46] text-white px-5 py-2 rounded-full">Logout</button></nav>;}
