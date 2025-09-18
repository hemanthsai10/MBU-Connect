import React, { useState } from "react";
import { auth, db } from "../../firebase/firebase-config";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import cabBg from "../../assets/cabs-bg.jpeg"; // Make sure this is a taxi/cab image

export default function DriverLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      const docRef = doc(db, "drivers", user.uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const driverData = docSnap.data();
        alert(`Welcome ${driverData.name} ✅`);
        navigate("/driver/dashboard", { state: { driverData } });
      } else {
        setError("No driver profile found in Firestore");
      }
    } catch (err) {
      setError("Invalid email or password");
    }
  };

  return (
    <div
      className="flex items-center justify-center min-h-screen bg-cover bg-center relative"
      style={{ backgroundImage: `url(${cabBg})` }}
    >
      {/* Overlay for better contrast */}
      <div className="absolute inset-0 bg-black bg-opacity-50"></div>

      {/* Login Card */}
      <div className="relative bg-white bg-opacity-90 rounded-3xl shadow-2xl w-96 p-10 backdrop-blur-md z-10">
        <h2 className="text-3xl font-bold text-center text-green-700 mb-6">🚖 Driver Login</h2>
        <p className="text-center text-gray-700 mb-8">
          Sign in to manage your rides and earnings
        </p>

        <form onSubmit={handleLogin} className="space-y-5">
          <input
            type="email"
            placeholder="Email"
            className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 transition"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 transition"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-3 rounded-xl font-semibold shadow-lg hover:shadow-2xl hover:scale-105 transform transition"
          >
            Login
          </button>
        </form>

        <p className="text-center text-gray-400 mt-6 text-sm">
          Don't have an account?{" "}
          <span
            className="text-green-600 font-semibold cursor-pointer hover:underline"
            onClick={() => navigate("/driver/register")}
          >
            Sign Up
          </span>
        </p>
      </div>
    </div>
  );
}