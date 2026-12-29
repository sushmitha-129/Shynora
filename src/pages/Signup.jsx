import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
} from "firebase/auth";

import { auth, db } from "../firebase/firebase";

import { doc, setDoc, serverTimestamp } from "firebase/firestore";

export default function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  const handleSignup = async () => {
    try {
      // Create user in Firebase Authentication
      const userCredential =
        await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );

      // Send verification email
      await sendEmailVerification(
        userCredential.user
      );

      // Save user in Firestore
      await setDoc(
        doc(db, "users", userCredential.user.uid),
        {
          email: userCredential.user.email,
          role: "customer",
          createdAt: serverTimestamp(),
        }
      );

      alert(
        "Verification email sent. Please verify your email before logging in."
      );

      navigate("/login");
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div
      className="
      min-h-screen
      bg-[#f8f3ef]
      flex
      items-center
      justify-center
      p-6
    "
    >
      <div
        className="
        bg-[#fffaf7]
        rounded-[40px]
        shadow-xl
        w-full
        max-w-md
        p-8
        text-center
      "
      >
        <h1
          className="
          text-4xl
          font-bold
          text-[#2f4f46]
        "
        >
          Create Account
        </h1>

        <p className="text-gray-500 mt-2">
          Join the Shynora Family
        </p>

        <img
          src="/images/cartoons.png"
          alt="cartoon"
          className="
          w-56
          mx-auto
          mt-2
          mb-2
        "
        />

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) =>
            setEmail(e.target.value)
          }
          className="
          w-full
          p-4
          rounded-full
          border
          mb-4
        "
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) =>
            setPassword(e.target.value)
          }
          className="
          w-full
          p-4
          rounded-full
          border
          mb-4
        "
        />

        <button
          onClick={handleSignup}
          className="
          w-full
          bg-[#2f4f46]
          text-white
          py-4
          rounded-full
          text-lg
          hover:bg-[#244039]
          transition
        "
        >
          Create Account
        </button>

        <p className="mt-6">
          Already have an account?

          <Link
            to="/login"
            className="
            ml-2
            text-[#2f4f46]
            font-semibold
          "
          >
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}