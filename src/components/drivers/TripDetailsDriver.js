import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

export default function TripDetailsDriver() {
  const { state } = useLocation();
  const { trip } = state;
  const navigate = useNavigate();
  const [showPassengers, setShowPassengers] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-r from-green-500 to-emerald-600 flex items-center justify-center p-6">
      <div className="bg-white rounded-xl shadow-lg max-w-md w-full p-6">
        <h2 className="text-2xl font-bold mb-4 text-green-700">{trip.vehicleType.toUpperCase()} Trip</h2>

        <div className="space-y-2">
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
        </div>

        <button
          onClick={() => setShowPassengers(!showPassengers)}
          className="mt-4 w-full bg-green-600 text-white py-2 rounded hover:bg-green-700 transition"
        >
          {showPassengers ? "Hide Passengers" : "Show Passengers"}
        </button>

        {showPassengers && (
          <div className="mt-4 border-t pt-4">
            <h3 className="font-bold mb-2">Passengers:</h3>
            {trip.passengers && trip.passengers.length > 0 ? (
              <ul className="space-y-2">
                {trip.passengers.map((p, index) => (
                  <li
                    key={index}
                    className="bg-gray-100 p-2 rounded shadow-sm flex justify-between"
                  >
                    <span>{p.studentName}</span>
                    <span className="text-gray-500 text-sm">{p.studentId}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500">No passengers have booked this trip yet.</p>
            )}
          </div>
        )}

        <button
          onClick={() => navigate("/driver/my-trips")}
          className="mt-6 w-full bg-gray-400 text-white py-2 rounded hover:bg-gray-500 transition"
        >
          Back to My Trips
        </button>
      </div>
    </div>
  );
}
