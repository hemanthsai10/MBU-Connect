import React from "react";

export default function TripCard({ trip, onClick, showBookNow, onBookNow }) {
  return (
    <div
      onClick={onClick}
      className="trip-card p-4 border rounded shadow mb-4 cursor-pointer hover:bg-gray-50"
    >
      <h3 className="font-semibold text-lg mb-1">
        {trip.startLocation} → {trip.endLocation}
      </h3>
      <p>Date: {trip.date}</p>
      <p>Available Seats: {trip.availableSeats1}</p>
      <p>Price Per Seat: ₹{trip.pricePerSeat}</p>

      <button
        onClick={(e) => {
          e.stopPropagation(); // Prevent triggering onClick of card
          onBookNow();
        }}
        disabled={!showBookNow}
        className={`mt-2 py-1 px-4 rounded text-white ${
          showBookNow ? "bg-green-600 hover:bg-green-700" : "bg-gray-400 cursor-not-allowed"
        }`}
      >
        {showBookNow ? "Book Now" : "No Seats "}
      </button>
    </div>
  );
}
