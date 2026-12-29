import { Link, useNavigate } from "react-router-dom";
import { FiSearch, FiShoppingBag } from "react-icons/fi";

import { auth } from "../firebase/firebase";
import { signOut, onAuthStateChanged } from "firebase/auth";

import { useEffect, useState } from "react";
import { useCart } from "../context/CartContext";

export default function Navbar() {

  const [user, setUser] = useState(null);

  const navigate = useNavigate();
  const { cartItems } = useCart();

  useEffect(() => {

    const unsubscribe = onAuthStateChanged(
      auth,
      (currentUser) => {
        setUser(currentUser);
      }
    );

    return () => unsubscribe();

  }, []);

  const handleLogout = async () => {

    try {

      await signOut(auth);

      alert("Logged Out Successfully");

      navigate("/");

    } catch (error) {

      console.log(error);

    }

  };

  return (

    <nav
      className="
      flex
      justify-between
      items-center
      px-12
      py-6
      "
    >

      {/* Logo */}

      <Link to="/">
        <h1
          className="
          text-3xl
          font-serif
          font-semibold
          "
        >
          SHYNORA
        </h1>
      </Link>

      {/* Menu */}

      <div
        className="
        flex
        gap-8
        text-sm
        "
      >

        <Link to="/">Home</Link>

        <Link to="/collections">
          Collections
        </Link>

        <Link to="/collections">
          New Arrivals
        </Link>

        <Link to="/collections">
          Gift Hampers
        </Link>

        <Link to="/about">
          About
        </Link>

      </div>

      {/* Right Side */}

      <div
        className="
        flex
        items-center
        gap-5
        "
      >

        <FiSearch size={20} />

        {user ? (

          <div className="relative group">

            <div
              className="
              w-12
              h-12
              rounded-full
              bg-[#2f4f46]
              text-white
              flex
              items-center
              justify-center
              font-bold
              text-lg
              cursor-pointer
              "
            >
              {user.email
                ?.charAt(0)
                .toUpperCase()}
            </div>

            {/* Dropdown */}

            <div
              className="
              absolute
              right-0
              top-12
              hidden
              group-hover:block
              bg-white
              shadow-lg
              rounded-xl
              overflow-hidden
              min-w-[140px]
              z-50
              "
            >

              <button
                onClick={handleLogout}
                className="
                w-full
                px-5
                py-3
                text-left
                hover:bg-gray-100
                "
              >
                Logout
              </button>

            </div>

          </div>

        ) : (

          <Link
            to="/signup"
            className="
            bg-[#2f4f46]
            text-white
            px-5
            py-3
            rounded-full
            "
          >
            Sign Up
          </Link>

        )}

        <div className="relative">

  <Link to="/cart">
    <FiShoppingBag
      size={22}
      className="cursor-pointer"
    />
  </Link>

  {cartItems.length > 0 && (

    <span
      className="
      absolute
      -top-2
      -right-2
      bg-red-500
      text-white
      text-xs
      w-5
      h-5
      rounded-full
      flex
      items-center
      justify-center
      "
    >
      {cartItems.reduce(
        (total, item) => total + item.quantity,
        0
      )}
    </span>

  )}

</div>

      </div>

    </nav>

  );
}