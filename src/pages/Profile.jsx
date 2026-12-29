import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
export default function Profile(){const {user,logout}=useAuth(); if(!user) return <div className="p-20 text-center">Please <Link className="underline" to="/login">login</Link></div>;
 return <div className="p-10 max-w-xl mx-auto"><h1 className="text-4xl font-serif mb-6">My Profile</h1><div className="bg-white rounded-3xl p-8 shadow"><p><b>Name:</b> {user.name}</p><p className="mt-2"><b>Email:</b> {user.email}</p>
 <Link to="/orders" className="inline-block mt-6 bg-[#2f4f46] text-white px-6 py-3 rounded-full">My Orders</Link>
 <button onClick={logout} className="ml-3 px-6 py-3 rounded-full border">Logout</button></div></div>;}
