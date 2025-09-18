import React, { useEffect, useState } from "react";
import { db, auth } from "../../firebase/firebase-config";
import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
  getDoc,
  query,
  where,
  getDocs,
} from "firebase/firestore";
import { useNavigate } from "react-router-dom";

function RideRequests() {
  const [requests, setRequests] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "bookings"), (snapshot) => {
      const rides = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));

      setRequests(
        rides.filter(
          (r) => r.status === "requested" && r.expiryTime > Date.now()
        )
      );
    });

    return () => unsub();
  }, []);

  const acceptRide = async (ride) => {
    const user = auth.currentUser;
    if (!user) return alert("Driver must be logged in!");

    try {
      // Check if driver has any active ongoing ride
      const bookingsQuery = query(
        collection(db, "bookings"),
        where("driverId", "==", user.uid),
        where("status", "in", ["accepted", "ongoing"])
      );
      const activeRidesSnapshot = await getDocs(bookingsQuery);

      if (!activeRidesSnapshot.empty) {
        alert(
          "You already have an active ride. Please complete it before accepting a new one."
        );
        return;
      }

      // Fetch current ride status
      const rideRef = doc(db, "bookings", ride.id);
      const rideSnap = await getDoc(rideRef);
      if (!rideSnap.exists()) return alert("Ride not found ❌");

      const current = rideSnap.data();
      if (current.status !== "requested" || current.expiryTime < Date.now()) {
        alert("Sorry, this ride was already taken/expired ❌");
        return;
      }

      // Accept the ride
      await updateDoc(rideRef, {
        status: "accepted",
        driverId: user.uid,
      });

      alert("Ride accepted ✅");
      navigate(`/driver/live-ride/${ride.id}`, { replace: true }); // Pass ride ID
    } catch (error) {
      console.error("Error accepting ride:", error);
      alert("Error while accepting ride, please try again.");
    }
  };

  const rejectRide = async (ride) => {
    const rideRef = doc(db, "bookings", ride.id);
    await updateDoc(rideRef, { status: "rejected" });
    alert("Ride rejected ❌");
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">
        🚗 Ride Requests
      </h2>

      {requests.length === 0 ? (
        <p className="text-gray-500 text-center mt-10 text-lg">
          No pending ride requests
        </p>
      ) : (
        <div className="space-y-6">
          {requests.map((req) => (
            <div
              key={req.id}
              className="bg-white p-5 rounded-2xl shadow-md border-l-4 border-indigo-600 hover:shadow-xl transition transform hover:-translate-y-1 flex flex-col md:flex-row justify-between items-center"
            >
              <div className="flex-1 text-gray-700 mb-4 md:mb-0">
                <p className="text-lg font-semibold">
                  {req.source} → {req.destination}
                </p>
                <p className="mt-1">
                  Fare: <span className="font-medium">₹{req.fare}</span>
                </p>
                <p className="mt-1">
                  Expires in: <CountdownTimer expiryTime={req.expiryTime} />
                </p>
                <span className="inline-block mt-2 px-2 py-1 text-sm font-medium rounded-full bg-yellow-100 text-yellow-800">
                  Requested
                </span>
              </div>

              <div className="flex gap-3 md:flex-col">
                <button
                  onClick={() => acceptRide(req)}
                  className="px-6 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition font-semibold"
                >
                  ✅ Accept
                </button>
                <button
                  onClick={() => rejectRide(req)}
                  className="px-6 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition font-semibold"
                >
                  ❌ Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Countdown Timer
function CountdownTimer({ expiryTime }) {
  const [timeLeft, setTimeLeft] = useState(Math.max(0, expiryTime - Date.now()));

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(Math.max(0, expiryTime - Date.now()));
    }, 1000);
    return () => clearInterval(timer);
  }, [expiryTime]);

  if (timeLeft <= 0)
    return (
      <span className="text-red-600 font-bold bg-red-100 px-2 py-1 rounded">
        Expired
      </span>
    );

  const mins = Math.floor(timeLeft / 60000);
  const secs = Math.floor((timeLeft % 60000) / 1000);
  const timerColor = timeLeft <= 60000 ? "text-red-600 font-bold" : "text-gray-800";

  return (
    <span className={timerColor}>
      {mins}:{secs.toString().padStart(2, "0")}
    </span>
  );
}

export default RideRequests;
