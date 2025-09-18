// src/components/students/BookingPage.js
import React, { useState, useEffect } from "react";
import MapPickerLeaflet from "../MapPickerLeaflet";
import { db, auth } from "../../firebase/firebase-config";
import {
  collection,
  addDoc,
  doc,
  onSnapshot,
  updateDoc,
  serverTimestamp,
  getDoc,
} from "firebase/firestore";
import { MapContainer, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { useNavigate } from "react-router-dom";

export default function BookingPage() {
  const [source, setSource] = useState("");
  const [destination, setDestination] = useState("");
  const [sourcePlace, setSourcePlace] = useState(null);
  const [destPlace, setDestPlace] = useState(null);

  const [distance, setDistance] = useState(0);
  const [farePerKm, setFarePerKm] = useState(10); // fallback fare

  const [sourceSuggestions, setSourceSuggestions] = useState([]);
  const [destSuggestions, setDestSuggestions] = useState([]);
  const [error, setError] = useState("");

  const [rideId, setRideId] = useState(null);
  const [rideStatus, setRideStatus] = useState("not_requested");
  const [timer, setTimer] = useState(0);

  // --- Fetch farePerKm from Firestore ---
  useEffect(() => {
    const fetchFare = async () => {
      try {
        const fareDoc = await getDoc(doc(db, "fare_settings", "current"));
        if (fareDoc.exists()) {
          const data = fareDoc.data();
          setFarePerKm(Number(data.farePerKm));
        } else {
          console.warn("Fare document does not exist. Using default fare.");
        }
      } catch (err) {
        console.error("Error fetching fare:", err);
      }
    };
    fetchFare();
  }, []);

  // --- Suggestion fetcher with debounce and abort ---
  const fetchSuggestions = (() => {
    let controller = null;
    return async (query, setSuggestions) => {
      if (!query) return setSuggestions([]);
      if (controller) controller.abort();
      controller = new AbortController();
      try {
        const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=6&q=${encodeURIComponent(
          query
        )}`;
        const res = await fetch(url, {
          signal: controller.signal,
          headers: {
            "User-Agent": "Mbu_connect/1.0 (hemantharisetty@gmail.com)",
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
    const t = setTimeout(() => fetchSuggestions(source, setSourceSuggestions), 200);
    return () => clearTimeout(t);
  }, [source]);

  useEffect(() => {
    const t = setTimeout(() => fetchSuggestions(destination, setDestSuggestions), 200);
    return () => clearTimeout(t);
  }, [destination]);

  // --- Handle selecting suggestion ---
  const handleSelect = (place, type) => {
    const coords = {
      lat: parseFloat(place.lat),
      lng: parseFloat(place.lon),
      display_name: place.display_name,
    };
    if (type === "source") {
      setSource(place.display_name);
      setSourcePlace(coords);
      setSourceSuggestions([]);
    } else {
      setDestination(place.display_name);
      setDestPlace(coords);
      setDestSuggestions([]);
    }
  };

  // --- Ride timer ---
  useEffect(() => {
    let interval = null;
    if (timer > 0 && rideStatus === "requested") {
      interval = setInterval(() => setTimer((t) => t - 1), 1000);
    } else if (timer === 0 && rideStatus === "requested") {
      expireRide();
    }
    return () => clearInterval(interval);
  }, [timer, rideStatus]);

  // --- Listen to ride status updates ---
  useEffect(() => {
    if (!rideId) return;
    const rideRef = doc(db, "bookings", rideId);
    const unsubscribe = onSnapshot(rideRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setRideStatus(data.status);
        if (data.status === "accepted") setTimer(0); // stop timer if accepted
      }
    });
    return () => unsubscribe();
  }, [rideId]);

  // --- Book Ride ---
  const bookRide = async () => {
    if (!sourcePlace || !destPlace) {
      return alert("Please select both source and destination from suggestions!");
    }

    const user = auth.currentUser;
    if (!user) return alert("You must be logged in to book a ride.");

    const fare = Number(distance || 0) * Number(farePerKm || 0);
    const expiryTime = Date.now() + 5 * 60 * 1000;

    try {
      const docRef = await addDoc(collection(db, "bookings"), {
        studentId: user.uid,
        studentEmail: user.email,
        source: sourcePlace.display_name,
        destination: destPlace.display_name,
        sourceCoords: { lat: sourcePlace.lat, lng: sourcePlace.lng },
        destCoords: { lat: destPlace.lat, lng: destPlace.lng },
        distance,
        fare,
        status: "requested",
        createdAt: serverTimestamp(),
        expiryTime,
      });

      setRideId(docRef.id);
      setRideStatus("requested");
      setTimer(Math.max(1, Math.ceil((expiryTime - Date.now()) / 1000)));

      alert(`Ride requested 🚖 Fare: ₹${fare.toFixed(2)}`);

      // reset form
      setSource("");
      setDestination("");
      setSourcePlace(null);
      setDestPlace(null);
      setDistance(0);
    } catch (err) {
      console.error("Error booking ride:", err);
      alert("Could not book ride. Try again later.");
    }
  };


  //Routing from Booking.js to Tracking.js
  const navigate = useNavigate();
  useEffect(() => {
    if (rideStatus === "accepted" && rideId) {
      navigate(`/student/tracking/${rideId}`);
    }
  }, [rideStatus, rideId, navigate]); // dependencies are important

  // --- Expire ride ---
  const expireRide = async () => {
    if (!rideId) return;
    try {
      const rideRef = doc(db, "bookings", rideId);
      await updateDoc(rideRef, { status: "expired" });
      setRideStatus("expired");
      alert("Ride acceptance time expired!");
    } catch (err) {
      console.error("expireRide error:", err);
    }
  };

  // --- Format timer ---
  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div style={{ padding: 20, background: "linear-gradient(to bottom right, #e0f7fa, #f0fdf4)", minHeight: "100vh" }}>
      <h2 style={{ marginBottom: 20, fontSize: 28, fontWeight: "bold", color: "#047857", textAlign: "center" }}>
        🚖 Book an Auto
      </h2>

      {/* Inputs */}
      <div style={{ display: "flex", flexDirection: "column", gap: 15, maxWidth: 500, margin: "0 auto 20px" }}>
        {/* Source */}
        <div style={{ position: "relative" }}>
          <input
            type="text"
            placeholder="Source"
            value={source}
            onChange={(e) => { setSource(e.target.value); setSourcePlace(null); }}
            style={{ width: "100%", padding: 12, borderRadius: 10, border: "1px solid #ccc", boxShadow: "0 3px 10px rgba(0,0,0,0.1)" }}
            disabled={rideStatus === "requested"}
          />
          {sourceSuggestions.length > 0 && (
            <ul style={{ position: "absolute", top: 48, left: 0, right: 0, background: "#fff", border: "1px solid #ddd", listStyle: "none", margin: 0, padding: 0, maxHeight: 200, overflowY: "auto", zIndex: 2000, borderRadius: 8, boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}>
              {sourceSuggestions.map((s, idx) => (
                <li key={idx} onClick={() => handleSelect(s, "source")}
                    style={{ padding: 10, cursor: "pointer", borderBottom: "1px solid #f0f0f0" }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "#f9fafb")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
                  {s.display_name}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Destination */}
        <div style={{ position: "relative" }}>
          <input
            type="text"
            placeholder="Destination"
            value={destination}
            onChange={(e) => { setDestination(e.target.value); setDestPlace(null); }}
            style={{ width: "100%", padding: 12, borderRadius: 10, border: "1px solid #ccc", boxShadow: "0 3px 10px rgba(0,0,0,0.1)" }}
            disabled={rideStatus === "requested"}
          />
          {destSuggestions.length > 0 && (
            <ul style={{ position: "absolute", top: 48, left: 0, right: 0, background: "#fff", border: "1px solid #ddd", listStyle: "none", margin: 0, padding: 0, maxHeight: 200, overflowY: "auto", zIndex: 2000, borderRadius: 8, boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}>
              {destSuggestions.map((d, idx) => (
                <li key={idx} onClick={() => handleSelect(d, "destination")}
                    style={{ padding: 10, cursor: "pointer", borderBottom: "1px solid #f0f0f0" }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "#f9fafb")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
                  {d.display_name}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Map */}
      <div style={{ marginBottom: 20, maxWidth: 700, margin: "0 auto" }}>
        <MapContainer style={{ height: 420, width: "100%" }} center={[20.5937, 78.9629]} zoom={6}>
          <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <MapPickerLeaflet sourcePlace={sourcePlace} destPlace={destPlace} setDistance={setDistance} />
        </MapContainer>
      </div>

      {/* Distance & Fare */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 15, maxWidth: 400, margin: "0 auto" }}>
        <div style={{ display: "flex", gap: 15, flexWrap: "wrap", flex: 1 }}>
          <div style={{ flex: "1 1 120px", background: "linear-gradient(135deg, #34d399, #059669)", color: "#fff", padding: 10, borderRadius: 10, textAlign: "center", boxShadow: "0 5px 15px rgba(0,0,0,0.2)" }}>
            <div style={{ fontSize: 14 }}>Distance</div>
            <div style={{ fontSize: 18, fontWeight: "bold", marginTop: 5 }}>{distance ? distance.toFixed(2) : "0.00"} km</div>
          </div>
          <div style={{ flex: "1 1 120px", background: "linear-gradient(135deg, #facc15, #ca8a04)", color: "#fff", padding: 10, borderRadius: 10, textAlign: "center", boxShadow: "0 5px 15px rgba(0,0,0,0.2)" }}>
            <div style={{ fontSize: 14 }}>Fare</div>
            <div style={{ fontSize: 18, fontWeight: "bold", marginTop: 5 }}>₹{(distance * farePerKm).toFixed(2)}</div>
          </div>
        </div>
        <button onClick={bookRide} style={{ padding: "12px 25px", borderRadius: 10, background: "#3b82f6", color: "#fff", fontWeight: "bold", border: "none", cursor: "pointer", flexShrink: 0, boxShadow: "0 5px 15px rgba(0,0,0,0.2)", transition: "transform 0.2s, box-shadow 0.2s" }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.05)"; e.currentTarget.style.boxShadow = "0 8px 20px rgba(0,0,0,0.3)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.boxShadow = "0 5px 15px rgba(0,0,0,0.2)"; }}
                disabled={rideStatus === "requested"}>
          {rideStatus === "requested" ? "Ride Requested" : "Book Now"}
        </button>
      </div>

      {/* Ride Status */}
      <div style={{ marginTop: 20, textAlign: "center", fontSize: 16 }}>
        {rideStatus === "requested" && <div>⏳ Time to accept ride: {formatTime(timer)}</div>}
        {rideStatus === "accepted" && <div style={{ color: "green" }}>✅ Driver has accepted your ride!</div>}
        {rideStatus === "expired" && <div style={{ color: "red" }}>❌ Ride expired</div>}
      </div>
    </div>
  );
}
