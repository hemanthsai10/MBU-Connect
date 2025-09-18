import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { db, auth } from "../../firebase/firebase-config";
import { doc, updateDoc, arrayUnion } from "firebase/firestore";

export default function TripDetails() {
  const { state } = useLocation();
  const { trip } = state;
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleBookSeat = async () => {
    setLoading(true);
    setError("");

    try {
      if (trip.availableSeats <= 0) {
        setError("No seats available");
        setLoading(false);
        return;
      }

      const tripRef = doc(db, "trips", trip.id);

      await updateDoc(tripRef, {
        passengers: arrayUnion({
          studentId: auth.currentUser.uid,
          studentName: auth.currentUser.displayName || "Unknown",
        }),
        availableSeats: trip.availableSeats - 1,
      });

      alert("Seat booked successfully ✅");
      navigate("/student/dashboard");
    } catch (err) {
      console.error(err);
      setError(err.message);
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center p-6">
      <div className="bg-white rounded-xl shadow-lg max-w-md w-full p-6">
        <h2 className="text-2xl font-bold mb-4">{trip.vehicleType.toUpperCase()} Trip</h2>
        <p>
          <span className="font-semibold">From:</span> {trip.startLocation}
        </p>
        <p>
          <span className="font-semibold">To:</span> {trip.endLocation}
        </p>
        <p>
          <span className="font-semibold">Date:</span> {trip.date} at {trip.time}
        </p>
        <p>
          <span className="font-semibold">Available Seats:</span> {trip.availableSeats}
        </p>
        <p>
          <span className="font-semibold">Price per Seat:</span> {trip.pricePerSeat} ₹
        </p>

        {error && <p className="text-red-500 mt-2">{error}</p>}

        <button
          onClick={handleBookSeat}
          disabled={loading}
          className="mt-4 w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 transition"
        >
          {loading ? "Booking..." : "Book Seat"}
        </button>
      </div>
    </div>
  );
}
