import React, { useState, useEffect } from "react";
import { db, auth } from "../../firebase/firebase-config";
import { collection, query, where, getDocs } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

export default function MyTrips() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        const driver = auth.currentUser;
        if (!driver) return;

        const tripsRef = collection(db, "trips");
        const q = query(tripsRef, where("driverId", "==", driver.uid));
        const querySnapshot = await getDocs(q);

        const driverTrips = [];
        querySnapshot.forEach((doc) => {
          driverTrips.push({ id: doc.id, ...doc.data() });
        });

        setTrips(driverTrips);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };

    fetchTrips();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-r from-green-500 to-emerald-600 p-6">
      <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-2xl font-bold mb-6 text-green-700 text-center">🚕 My Trips</h2>

        {loading ? (
          <p className="text-gray-500 text-center">Loading trips...</p>
        ) : trips.length === 0 ? (
          <p className="text-gray-500 text-center">You have not added any trips yet.</p>
        ) : (
          trips.map((trip) => (
            <div
              key={trip.id}
              className="bg-gray-100 p-4 rounded-xl shadow-md mb-4 hover:shadow-lg cursor-pointer"
              onClick={() => navigate("/driver/trip/" + trip.id, { state: { trip } })}
            >
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-lg">{trip.vehicleType.toUpperCase()}</h3>
                  <p className="text-gray-600">
                    {trip.startLocation} → {trip.endLocation}
                  </p>
                  <p className="text-gray-500 text-sm">
                    {trip.date} at {trip.time}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-green-600">{trip.pricePerSeat} ₹/seat</p>
                  <p className="text-gray-500 text-sm">{trip.availableSeats} seats left</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
