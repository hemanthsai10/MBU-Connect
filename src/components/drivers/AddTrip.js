// src/components/drivers/AddTrip.js
import React, { useState, useEffect } from "react";
import { db, auth } from "../../firebase/firebase-config";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

export default function AddTrip() {
  const [vehicleType, setVehicleType] = useState("car");
  const [startLocation, setStartLocation] = useState("");
  const [endLocation, setEndLocation] = useState("");
  const [startPlace, setStartPlace] = useState(null);
  const [endPlace, setEndPlace] = useState(null);

  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [availableSeats, setAvailableSeats] = useState(1);
  const [pricePerSeat, setPricePerSeat] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [startSuggestions, setStartSuggestions] = useState([]);
  const [endSuggestions, setEndSuggestions] = useState([]);

  const navigate = useNavigate();

  // --- Optimized Suggestion Fetcher ---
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
        if (err.name !== "AbortError") {
          console.error("Suggestion fetch error:", err);
          setError("Could not fetch suggestions. Try again.");
        }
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
    const coords = {
      lat: parseFloat(place.lat),
      lng: parseFloat(place.lon),
      display_name: place.display_name,
    };
    if (type === "start") {
      setStartLocation(place.display_name);
      setStartPlace(coords);
      setStartSuggestions([]);
    } else {
      setEndLocation(place.display_name);
      setEndPlace(coords);
      setEndSuggestions([]);
    }
  };

  const handleAddTrip = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const driver = auth.currentUser;

      if (!driver) {
        setError("Driver not logged in");
        setLoading(false);
        return;
      }

      if (!startPlace || !endPlace) {
        setError("Please select start and end location from suggestions!");
        setLoading(false);
        return;
      }

      await addDoc(collection(db, "trips"), {
        driverId: driver.uid,
        driverName: driver.displayName || "Unknown",
        vehicleType,
        startLocation: startPlace.display_name,
        endLocation: endPlace.display_name,
        startCoords: { lat: startPlace.lat, lng: startPlace.lng },
        endCoords: { lat: endPlace.lat, lng: endPlace.lng },
        date,
        time,
        availableSeats: parseInt(availableSeats),
        pricePerSeat: parseFloat(pricePerSeat),
        passengers: [],
        createdAt: serverTimestamp(),
      });

      alert("Trip added successfully ✅");
      navigate("/driver/dashboard");
    } catch (err) {
      setError(err.message);
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-green-500 to-emerald-600 flex items-center justify-center p-6">
      <div className="bg-white w-full max-w-lg rounded-xl shadow-lg p-8">
        <h2 className="text-3xl font-bold text-green-700 mb-6 text-center">🚕 Add a Trip</h2>
        <form onSubmit={handleAddTrip} className="space-y-4">

          {/* Vehicle Type */}
          <div>
            <label className="block mb-1 font-semibold">Vehicle Type</label>
            <select
              className="w-full p-2 border rounded"
              value={vehicleType}
              onChange={(e) => setVehicleType(e.target.value)}
              required
            >
              <option value="bike">Bike</option>
              <option value="auto">Auto</option>
              <option value="car">Car</option>
            </select>
          </div>

          {/* Start Location */}
          <div style={{ position: "relative" }}>
            <label className="block mb-1 font-semibold">Start Location</label>
            <input
              type="text"
              className="w-full p-2 border rounded"
              value={startLocation}
              onChange={(e) => { setStartLocation(e.target.value); setStartPlace(null); }}
              placeholder="Enter starting point"
              required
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
            <label className="block mb-1 font-semibold">End Location</label>
            <input
              type="text"
              className="w-full p-2 border rounded"
              value={endLocation}
              onChange={(e) => { setEndLocation(e.target.value); setEndPlace(null); }}
              placeholder="Enter destination"
              required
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

          {/* Date & Time */}
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block mb-1 font-semibold">Date</label>
              <input
                type="date"
                className="w-full p-2 border rounded"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
            <div className="flex-1">
              <label className="block mb-1 font-semibold">Time</label>
              <input
                type="time"
                className="w-full p-2 border rounded"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Seats & Price */}
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block mb-1 font-semibold">Available Seats</label>
              <input
                type="number"
                className="w-full p-2 border rounded"
                value={availableSeats}
                onChange={(e) => setAvailableSeats(e.target.value)}
                min="1"
                required
              />
            </div>
            <div className="flex-1">
              <label className="block mb-1 font-semibold">Price per Seat</label>
              <input
                type="number"
                className="w-full p-2 border rounded"
                value={pricePerSeat}
                onChange={(e) => setPricePerSeat(e.target.value)}
                min="0"
                required
              />
            </div>
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <button
            type="submit"
            className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition"
            disabled={loading}
          >
            {loading ? "Adding Trip..." : "Add Trip"}
          </button>
        </form>
      </div>
    </div>
  );
}