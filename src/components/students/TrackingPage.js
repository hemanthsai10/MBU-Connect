import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate  } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-routing-machine/dist/leaflet-routing-machine.js";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../../firebase/firebase-config";

const driverIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/61/61168.png",
  iconSize: [40, 40],
  iconAnchor: [20, 40],
});

function Routing({ from, to }) {
  const map = useMap();
  const routingRef = useRef();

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

export default function StudentLiveTracking() {
  const { rideId } = useParams();
  const [ride, setRide] = useState(null);
  const [driverPos, setDriverPos] = useState(null);
  const [statusText, setStatusText] = useState("Waiting for driver...");
  const [progress, setProgress] = useState(0);
  const navigate = useNavigate();

  // Real-time listen for ride document changes
  useEffect(() => {
    if (!rideId) return;

    const rideRef = doc(db, "bookings", rideId);
    const unsubscribe = onSnapshot(
      rideRef,
      (docSnap) => {
        if (docSnap.exists()) {
          setRide({ id: docSnap.id, ...docSnap.data() });
        } else {
          alert("Ride not found!");
        }
      },
      (error) => {
        console.error(error);
        alert("Failed to fetch ride");
      }
    );

    return () => unsubscribe();
  }, [rideId]);

  // Simulate driver movement and update status based on progress
  useEffect(() => {
    if (!ride) return;

    const src = ride.sourceCoords;
    const dest = ride.destCoords;
    const startPos = { lat: src.lat + 0.002, lng: src.lng + 0.002 }; // Start slightly offset

    setDriverPos(startPos);
    let step = 0;
    const totalSteps = 100;

    const interval = setInterval(() => {
      step++;
      const t = step / totalSteps;

      let currentPos;
      if (t <= 0.2) {
        const p = t / 0.2;
        currentPos = {
          lat: startPos.lat + p * (src.lat - startPos.lat),
          lng: startPos.lng + p * (src.lng - startPos.lng),
        };
        setStatusText("Driver arriving at pickup location...");
      } else {
        const p = (t - 0.2) / 0.8;
        currentPos = {
          lat: src.lat + p * (dest.lat - src.lat),
          lng: src.lng + p * (dest.lng - src.lng),
        };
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

  // Navigate away when ride status is completed
  useEffect(() => {
    if (ride && ride.status === "completed") {
      navigate("/student/TripCompleted", { state: { rideId: ride.id } });
    }
  }, [ride, navigate]);

  if (!ride) return <div>Loading booking info...</div>;

  return (
    <div style={{ padding: 20 }}>
      <h2>📍 Live Tracking</h2>
      <p style={{ fontWeight: "bold", color: "#059669", fontSize: "18px" }}>
        {statusText}
      </p>
      <div className="w-full bg-gray-300 rounded-full h-4 mb-4">
        <div
          className="bg-indigo-600 h-4 rounded-full transition-all duration-500"
          style={{ width: `${progress.toFixed(1)}%` }}
        ></div>
      </div>
      <MapContainer
        style={{ height: "500px", width: "100%", marginTop: 20 }}
        center={driverPos ? [driverPos.lat, driverPos.lng] : [ride.sourceCoords.lat, ride.sourceCoords.lng]}
        zoom={13}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <Marker position={[ride.sourceCoords.lat, ride.sourceCoords.lng]}>
          <Popup>Pickup Location</Popup>
        </Marker>
        <Marker position={[ride.destCoords.lat, ride.destCoords.lng]}>
          <Popup>Destination</Popup>
        </Marker>
        {driverPos && (
          <Marker position={[driverPos.lat, driverPos.lng]} icon={driverIcon}>
            <Popup>Driver Live</Popup>
          </Marker>
        )}
        <Routing from={ride.sourceCoords} to={ride.destCoords} />
      </MapContainer>
    </div>
  );
}
