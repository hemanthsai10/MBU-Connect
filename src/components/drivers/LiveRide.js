import React, { useEffect, useState, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-routing-machine/dist/leaflet-routing-machine.js";
import { db } from "../../firebase/firebase-config";
import { doc, getDoc, updateDoc } from "firebase/firestore";

// Fix default Leaflet icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

// Routing Component
function Routing({ from, to }) {
  const map = useMap();
  const routingRef = useRef(null);

  useEffect(() => {
    if (!from || !to || !L.Routing) return;

    if (routingRef.current) map.removeControl(routingRef.current);

    const control = L.Routing.control({
      waypoints: [L.latLng(from.lat, from.lng), L.latLng(to.lat, to.lng)],
      routeWhileDragging: false,
      addWaypoints: false,
      show: false,
      lineOptions: { styles: [{ color: "blue", weight: 5 }] },
      createMarker: () => null,
    }).addTo(map);

    routingRef.current = control;

    return () => {
      if (routingRef.current) {
        map.removeControl(routingRef.current);
        routingRef.current = null;
      }
    };
  }, [map, from, to]);

  return null;
}

export default function LiveRide() {
  const { rideId } = useParams();
  const navigate = useNavigate();
  const [ride, setRide] = useState(null);
  const [driverPos, setDriverPos] = useState(null);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("Waiting for driver...");

  const driverIcon = new L.Icon({
    iconUrl: "https://cdn-icons-png.flaticon.com/512/61/61168.png",
    iconSize: [40, 40],
    iconAnchor: [20, 40],
  });

  // Fetch ride data
  useEffect(() => {
    const fetchRide = async () => {
      if (!rideId) return;
      try {
        const rideRef = doc(db, "bookings", rideId);
        const rideSnap = await getDoc(rideRef);
        if (rideSnap.exists()) setRide({ id: rideSnap.id, ...rideSnap.data() });
        else alert("Ride not found!");
      } catch (err) {
        console.error(err);
        alert("Failed to fetch ride");
      }
    };
    fetchRide();
  }, [rideId]);

  // Simulated live tracking
  useEffect(() => {
    if (!ride) return;

    const src = ride.sourceCoords;
    const dest = ride.destCoords;
    const startPos = { lat: src.lat + 0.002, lng: src.lng + 0.002 };
    setDriverPos(startPos);

    const totalSteps = 100;
    let step = 0;

    const interval = setInterval(() => {
      step++;
      const t = step / totalSteps;

      let currentPos;
      if (t <= 0.2) {
        const p = t / 0.2;
        currentPos = { lat: startPos.lat + p * (src.lat - startPos.lat), lng: startPos.lng + p * (src.lng - startPos.lng) };
        setStatusText("Driver arriving at pickup location...");
      } else {
        const p = (t - 0.2) / 0.8;
        currentPos = { lat: src.lat + p * (dest.lat - src.lat), lng: src.lng + p * (dest.lng - src.lng) };
        setStatusText("Driver on the way to destination...");
      }

      setDriverPos(currentPos);
      setProgress(t * 100);

      if (step >= totalSteps) {
        clearInterval(interval);
        setStatusText("Driver arrived at destination!");
        setProgress(100);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [ride]);

  // End ride
  const endRide = async () => {
    if (!ride) return;
    try {
      await updateDoc(doc(db, "bookings", ride.id), { status: "completed" });
      alert("Ride completed ✅");
      navigate("/driver/TripCompleted", { replace: true });
    } catch (err) {
      console.error("Failed to complete ride:", err);
      alert("Failed to complete ride. Please try again.");
    }
  };

  if (!ride) return <p className="text-center mt-10">Loading ride info…</p>;

  return (
    <div className="min-h-screen p-6 bg-gray-50">
      <h2 className="text-2xl font-bold mb-2">Live Ride: {ride.source} → {ride.destination}</h2>
      <p className="mb-4">Fare: ₹{ride.fare}</p>
      <p className="mb-2 font-medium">{statusText}</p>

      {/* Progress Bar */}
      <div className="w-full bg-gray-300 rounded-full h-4 mb-4">
        <div
          className="bg-indigo-600 h-4 rounded-full transition-all duration-500"
          style={{ width: `${progress.toFixed(1)}%` }}
        ></div>
      </div>

      {/* Map */}
      <div className="h-[500px] mb-4 rounded-xl overflow-hidden shadow-lg">
        <MapContainer
          center={[ride.sourceCoords.lat, ride.sourceCoords.lng]}
          zoom={14}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <Marker position={[ride.sourceCoords.lat, ride.sourceCoords.lng]}><Popup>Pickup Location</Popup></Marker>
          <Marker position={[ride.destCoords.lat, ride.destCoords.lng]}><Popup>Destination</Popup></Marker>
          {driverPos && <Marker position={[driverPos.lat, driverPos.lng]} icon={driverIcon}><Popup>Driver</Popup></Marker>}
          <Routing from={ride.sourceCoords} to={ride.destCoords} />
        </MapContainer>
      </div>

      <button
        onClick={endRide}
        className="px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition"
      >
        ✅ End Ride
      </button>
    </div>
  );
}
