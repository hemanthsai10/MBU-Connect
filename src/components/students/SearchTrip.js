import React, { useState, useEffect } from "react";
import { collection, getDocs, doc, updateDoc, arrayUnion, increment } from "firebase/firestore";
import { db } from "../../firebase/firebase-config";
import TripCard from "./TripCard";
import { useNavigate } from "react-router-dom";

export default function SearchTrip() {
  const [startLocation, setStartLocation] = useState("");
  const [endLocation, setEndLocation] = useState("");
  const [startPlace, setStartPlace] = useState(null);
  const [endPlace, setEndPlace] = useState(null);

  const [startSuggestions, setStartSuggestions] = useState([]);
  const [endSuggestions, setEndSuggestions] = useState([]);

  const [date, setDate] = useState("");
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // --- Optimized Suggestions Fetcher ---
  const fetchSuggestions = (() => {
    let controller = null;
    return async (query, setSuggestions) => {
      if (!query) {
        setSuggestions([]);
        return;
      }
      if (controller) controller.abort();
      controller = new AbortController();
      try {
        const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=6&q=${encodeURIComponent(
          query
        )}`;
        const res = await fetch(url, {
          signal: controller.signal,
          headers: {
            "User-Agent": "MBUTransport/1.0",
            Accept: "application/json",
          },
        });
        if (!res.ok) throw new Error("Failed to fetch suggestions");
        const data = await res.json();
        setSuggestions(data);
      } catch (err) {
        if (err.name !== "AbortError") console.error(err);
      }
    };
  })();

  useEffect(() => {
    const t = setTimeout(() => fetchSuggestions(startLocation, setStartSuggestions), 200);
    return () => clearTimeout(t);
  }, [startLocation]);

  useEffect(() => {
    const t = setTimeout(() => fetchSuggestions(endLocation, setEndSuggestions), 200);
    return () => clearTimeout(t);
  }, [endLocation]);

  const handleSelect = (place, type) => {
    if (type === "start") {
      setStartLocation(place.display_name);
      setStartPlace({ lat: place.lat, lng: place.lon, display_name: place.display_name });
      setStartSuggestions([]);
    } else {
      setEndLocation(place.display_name);
      setEndPlace({ lat: place.lat, lng: place.lon, display_name: place.display_name });
      setEndSuggestions([]);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const tripsRef = collection(db, "trips");
      const querySnapshot = await getDocs(tripsRef);
      const results = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        if (
          (!startLocation || data.startLocation === startLocation) &&
          (!endLocation || data.endLocation === endLocation) &&
          (!date || data.date === date)
        ) {
          results.push({ id: doc.id, ...data });
        }
      });
      setTrips(results);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  // Example user info for booking (replace with your auth logic)
  const userId = "exampleUserId";
  const userName = "Example User";

  const handleBookNow = async (tripId) => {
    try {
      const tripRef = doc(db, "trips", tripId);

      // Decrement seats and add passenger atomically
      await updateDoc(tripRef, {
        availableSeats1: increment(0),
        passengers: arrayUnion({ userId, userName, bookedAt: new Date() }),
      });

      alert("Successfully booked your seat!");

      // Optionally refresh trips after booking
      // Here, just re-run search to update UI
      await handleSearch(new Event("submit"));
    } catch (error) {
      console.error("Error booking trip:", error);
      alert("Failed to book seat. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-indigo-500 to-purple-600 p-6">
      <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-2xl font-bold text-center mb-6">🔎 Search Trips</h2>

        <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          {/* Start Location */}
          <div style={{ position: "relative" }}>
            <input
              type="text"
              placeholder="Start Location"
              className="p-2 border rounded w-full"
              value={startLocation}
              onChange={(e) => {
                setStartLocation(e.target.value);
                setStartPlace(null);
              }}
            />
            {startSuggestions.length > 0 && (
              <ul className="absolute top-10 left-0 right-0 bg-white border max-h-40 overflow-y-auto z-50">
                {startSuggestions.map((s, idx) => (
                  <li
                    key={idx}
                    onClick={() => handleSelect(s, "start")}
                    className="p-2 cursor-pointer hover:bg-gray-100"
                  >
                    {s.display_name}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* End Location */}
          <div style={{ position: "relative" }}>
            <input
              type="text"
              placeholder="End Location"
              className="p-2 border rounded w-full"
              value={endLocation}
              onChange={(e) => {
                setEndLocation(e.target.value);
                setEndPlace(null);
              }}
            />
            {endSuggestions.length > 0 && (
              <ul className="absolute top-10 left-0 right-0 bg-white border max-h-40 overflow-y-auto z-50">
                {endSuggestions.map((s, idx) => (
                  <li
                    key={idx}
                    onClick={() => handleSelect(s, "end")}
                    className="p-2 cursor-pointer hover:bg-gray-100"
                  >
                    {s.display_name}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Date */}
          <input
            type="date"
            className="p-2 border rounded"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />

          <button
            type="submit"
            className="col-span-1 sm:col-span-3 bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 transition"
            disabled={loading}
          >
            {loading ? "Searching..." : "Search"}
          </button>
        </form>

        <div>
          {trips.length === 0 ? (
            <p className="text-gray-500 text-center">No trips found</p>
          ) : (
            trips.map((trip) => (
              <TripCard
                key={trip.id}
                trip={trip}
                onClick={() => navigate("/student/trip/" + trip.id, { state: { trip } })}
                showBookNow={trip.availableSeats1 > 0}
                onBookNow={() => handleBookNow(trip.id)}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
