import { Link, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";

import { auth } from "../../firebase/firebase";

export default function AdminNavbar() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/admin/login");
  };

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-8 h-20 flex items-center justify-between">

        <div className="flex items-center gap-12">

          <h1 className="text-4xl font-serif">
            SHYNORA ADMIN
          </h1>

          <div className="flex gap-8 text-lg">

            <Link
              to="/admin/dashboard"
              className="hover:text-[#2f4f46]"
            >
              Dashboard
            </Link>

            <Link
              to="/admin/dashboard"
              className="hover:text-[#2f4f46]"
            >
              Products
            </Link>

            <Link
              to="#"
              className="hover:text-[#2f4f46]"
            >
              Orders
            </Link>

            <Link
              to="#"
              className="hover:text-[#2f4f46]"
            >
              Customers
            </Link>

          </div>

        </div>

        <button
          onClick={handleLogout}
          className="
            bg-[#2f4f46]
            text-white
            px-6
            py-3
            rounded-xl
            hover:bg-[#244039]
            transition
          "
        >
          Logout
        </button>

      </div>
    </nav>
  );
}