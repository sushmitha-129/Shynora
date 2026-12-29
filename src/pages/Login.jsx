import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { useLocation } from "react-router-dom";

import {
  signInWithEmailAndPassword,
} from "firebase/auth";

import { auth } from "../firebase/firebase";

export default function Login() {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();
  const location = useLocation();

  const handleLogin = async () => {

  try {

    const userCredential =
      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

    if (
      !userCredential.user.emailVerified
    ) {

      await signOut(auth);

      alert(
        "Please verify your email before logging in."
      );

      return;

    }

    alert("Login Successful");

    const redirectTo =
  location.state?.redirectTo || "/";

navigate(redirectTo);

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
          Welcome Back
        </h1>

        <p className="text-gray-500 mt-2">
          Login to continue shopping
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
          onClick={handleLogin}
          className="
          w-full
          bg-[#2f4f46]
          text-white
          py-4
          rounded-full
          text-lg
          "
        >
          Login
        </button>

        <p className="mt-6">

          Don't have an account?

          <Link
            to="/signup"
            className="
            ml-2
            text-[#2f4f46]
            font-semibold
            "
          >
            Sign Up
          </Link>

        </p>

      </div>
    </div>
  );
}