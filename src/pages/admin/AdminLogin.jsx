import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";

import { doc, getDoc } from "firebase/firestore";

import { auth, db } from "../../firebase/firebase";

export default function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      // Login with Firebase Authentication
      const userCredential =
        await signInWithEmailAndPassword(
          auth,
          email,
          password
        );

      const uid = userCredential.user.uid;

      // Get user document from Firestore
      const userDoc = await getDoc(
        doc(db, "users", uid)
      );

      if (!userDoc.exists()) {
        alert("User record not found.");

        await signOut(auth);

        return;
      }

      const userData = userDoc.data();

      // Check if user is an admin
      if (userData.role !== "admin") {
        alert("Access Denied. Admins only.");

        await signOut(auth);

        return;
      }

      navigate("/admin/dashboard");

    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#faf8f5]">
      <div className="bg-white p-10 rounded-3xl shadow-lg w-[420px]">
        <h1 className="text-4xl font-serif text-center mb-8">
          SHYNORA
        </h1>

        <h2 className="text-2xl text-center mb-8">
          Admin Login
        </h2>

        <form
          onSubmit={handleLogin}
          className="space-y-5"
        >
          <input
            type="email"
            placeholder="Admin Email"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
            className="w-full border rounded-xl p-4 outline-none"
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
            className="w-full border rounded-xl p-4 outline-none"
            required
          />

          <button
            type="submit"
            className="w-full bg-[#2f4f46] text-white py-4 rounded-xl hover:bg-[#244039] transition"
          >
            Login
          </button>
        </form>
      </div>
    </div>
  );
}