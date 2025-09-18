import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { auth, db } from "../../firebase/firebase-config";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";

function AdminSignup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await setDoc(doc(db, "admins", user.uid), {
        name,
        email,
        role: "admin",
        createdAt: new Date(),
      });

      alert("✅ Admin account created successfully!");
      navigate("/admin/login");
    } catch (err) {
      console.error("Signup error:", err);
      alert(err.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-300">
      <div className="bg-white rounded-2xl shadow-2xl p-10 w-full max-w-md border border-gray-200">
        {/* Heading */}
        <h2 className="text-3xl font-extrabold mb-6 text-center text-gray-800">
          🛡️ Admin Signup
        </h2>

        {/* Form */}
        <form onSubmit={handleSignup} className="flex flex-col gap-5">
          <input
            type="text"
            placeholder="👤 Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="p-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-yellow-500"
          />
          <input
            type="email"
            placeholder="📧 Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="p-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-yellow-500"
          />
          <input
            type="password"
            placeholder="🔑 Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="p-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-yellow-500"
          />

          {/* Submit Button */}
          <button
            type="submit"
            className="bg-yellow-600 text-white py-3 rounded-lg font-semibold hover:bg-yellow-700 hover:shadow-lg transition-transform transform hover:scale-105"
          >
            Create Admin Account
          </button>
        </form>

        {/* Already have account */}
        <p className="text-sm mt-5 text-gray-700 text-center">
          Already have an account?{" "}
          <Link
            to="/admin/login"
            className="text-yellow-700 font-semibold hover:underline hover:text-yellow-800"
          >
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}

export default AdminSignup;