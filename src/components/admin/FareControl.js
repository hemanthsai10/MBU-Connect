import React, { useState, useEffect } from "react";
import { db } from "../../firebase/firebase-config";
import { doc, setDoc, getDoc } from "firebase/firestore";

export default function FareControl() {
  const [fare, setFare] = useState(10);
  const [loading, setLoading] = useState(false);

  // Fetch current fare from Firebase
  useEffect(() => {
    const fetchFare = async () => {
      try {
        const docRef = doc(db, "fare_settings", "current");
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setFare(docSnap.data().farePerKm);
        }
      } catch (error) {
        console.error("Error fetching fare:", error);
      }
    };
    fetchFare();
  }, []);

  const updateFare = async () => {
    setLoading(true);
    try {
      await setDoc(doc(db, "fare_settings", "current"), { farePerKm: Number(fare) });
      alert("✅ Fare updated successfully!");
    } catch (err) {
      console.error("Error updating fare:", err);
    }
    setLoading(false);
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-blue-100 to-purple-100">
      <div className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          ⚖ Fare Control
        </h2>

        <div className="mb-4">
          <p className="text-gray-600 text-lg font-medium">
            Current Fare: <span className="text-indigo-600 font-bold">₹{fare} / km</span>
          </p>
        </div>

        <div className="mb-6">
          <label className="block text-gray-700 font-medium mb-2">
            Update Fare per Km
          </label>
          <input
            type="number"
            value={fare}
            onChange={(e) => setFare(e.target.value)}
            className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-400 shadow-sm"
          />
        </div>

        <button
          onClick={updateFare}
          disabled={loading}
          className={`w-full py-3 rounded-lg font-semibold text-white shadow-md transition-transform transform hover:scale-105 ${
            loading
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-indigo-600 hover:bg-indigo-700"
          }`}
        >
          {loading ? "Updating..." : "Update Fare"}
        </button>
      </div>
    </div>
  );
}