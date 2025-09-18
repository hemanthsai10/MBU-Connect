// components/drivers/DriverDashboard.js
import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { auth, db } from "../../firebase/firebase-config";
import { signOut } from "firebase/auth";
import { collection, query, where, getDocs, onSnapshot } from "firebase/firestore";

function DriverDashboard() {
  const location = useLocation();
  const navigate = useNavigate();

  const driverData = location.state?.driverData;

  const [totalTrips, setTotalTrips] = useState(0);
  const [pendingRequests, setPendingRequests] = useState(0);
  const [activeRideId, setActiveRideId] = useState(null);
  const [earningsToday, setEarningsToday] = useState(0);

  useEffect(() => {
    if (!driverData) {
      navigate("/driver/login");
    } else {
      fetchTripStats();
      fetchActiveRide();
      fetchTodaysEarnings();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [driverData, navigate]);

  // Fetch trip statistics
  const fetchTripStats = async () => {
    try {
      const tripsRef = collection(db, "trips");

      const totalQuery = query(
        tripsRef,
        where("driverId", "==", driverData.id || driverData.uid)
      );
      const totalSnapshot = await getDocs(totalQuery);
      setTotalTrips(totalSnapshot.size);

      const pendingQuery = query(
        tripsRef,
        where("driverId", "==", driverData.id || driverData.uid),
        where("status", "==", "pending")
      );
      const pendingSnapshot = await getDocs(pendingQuery);
      setPendingRequests(pendingSnapshot.size);
    } catch (err) {
      console.error("Error fetching trips:", err);
    }
  };

  // Fetch active ride (accepted ride)
  const fetchActiveRide = async () => {
    try {
      const bookingsRef = collection(db, "bookings");
      const q = query(
        bookingsRef,
        where("driverId", "==", driverData.id || driverData.uid),
        where("status", "==", "accepted")
      );
      const snapshot = await getDocs(q);
      if (!snapshot.empty) {
        setActiveRideId(snapshot.docs[0].id); // Take first active ride
      }
    } catch (err) {
      console.error("Error fetching active ride:", err);
    }
  };

  // Fetch today's earnings dynamically
  const fetchTodaysEarnings = () => {
    try {
      const tripsRef = collection(db, "trips");

      const completedQuery = query(
        tripsRef,
        where("driverId", "==", driverData.id || driverData.uid),
        where("status", "==", "completed")
      );

      // 🔥 Real-time updates
      onSnapshot(completedQuery, (snapshot) => {
        let totalEarnings = 0;
        const today = new Date().toDateString();

        snapshot.forEach((doc) => {
          const trip = doc.data();
          if (trip.completedAt) {
            const tripDate = new Date(trip.completedAt.seconds * 1000).toDateString();
            if (tripDate === today) {
              totalEarnings += trip.fare || 0;
            }
          }
        });

        setEarningsToday(totalEarnings);
      });
    } catch (err) {
      console.error("Error fetching today's earnings:", err);
    }
  };

  // Navigate to live ride
  const navigateToLiveRide = () => {
    if (activeRideId) {
      navigate(`/driver/live-ride/${activeRideId}`);
    } else {
      alert("No active rides currently!");
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/driver/login");
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  if (!driverData) return null;

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-md flex flex-col">
        <div className="p-6 text-center border-b border-gray-200">
          <h2 className="text-2xl font-extrabold text-indigo-600">🚖 MBU Connect</h2>
          <p className="text-gray-700 mt-3 text-sm flex items-center justify-center">
            👤 {driverData.name}
          </p>
          {driverData.email && (
            <p className="text-gray-600 text-xs flex items-center justify-center mt-1">
              📧 {driverData.email}
            </p>
          )}
          {driverData.mobile && (
            <p className="text-gray-600 text-xs flex items-center justify-center mt-1">
              📱 {driverData.mobile}
            </p>
          )}
        </div>

        <nav className="flex-1 px-4 py-6 space-y-3">
          <Link
            to="/driver/requests"
            className="block px-4 py-3 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700 transition"
          >
            View Requests
          </Link>
          <div
            onClick={navigateToLiveRide}
            className="block px-4 py-3 rounded-lg bg-emerald-600 text-white font-medium hover:bg-emerald-700 transition cursor-pointer"
          >
            Live Ride
          </div>
          <Link
            to="/driver/earnings"
            className="block px-4 py-3 rounded-lg bg-yellow-500 text-white font-medium hover:bg-yellow-600 transition"
          >
            Earnings
          </Link>
          <Link
            to="/driver/add-trip"
            className="block px-4 py-3 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 transition"
          >
            Add Pooling Trip
          </Link>
          <Link
            to="/driver/my-trips"
            className="block px-4 py-3 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition"
          >
            My Trips
          </Link>
        </nav>

        <button
          onClick={handleLogout}
          className="m-4 py-3 rounded-lg bg-red-600 text-white font-medium hover:bg-red-700 transition"
        >
          Logout
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8 flex flex-col">
        {/* Hero Banner */}
        <div className="relative bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-8 shadow-lg text-white mb-10 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold">Welcome, {driverData.name} 👋</h1>
            <p className="mt-2 text-lg text-gray-200">
              Manage your rides, track trips, and check your earnings.
            </p>
            <div
              onClick={navigateToLiveRide}
              className="inline-block mt-6 bg-yellow-400 text-gray-900 font-semibold py-3 px-6 rounded-lg hover:bg-yellow-500 transition transform hover:scale-105 shadow-lg cursor-pointer"
            >
              🚖 Go to Live Ride
            </div>
          </div>
          <img
            src="https://cdn-icons-png.flaticon.com/512/3097/3097144.png"
            alt="Driver Ride"
            className="w-40 hidden md:block"
          />
        </div>

        {/* Dashboard Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <Link
            to="/driver/requests"
            className="bg-gradient-to-r from-green-400 to-green-600 p-6 rounded-xl shadow-lg hover:shadow-2xl transform hover:-translate-y-1 transition"
          >
            <h2 className="text-lg font-semibold text-white">🚖 Active Requests</h2>
            <p className="text-white mt-2">View pending ride requests from students.</p>
          </Link>

          <div
            onClick={navigateToLiveRide}
            className="bg-gradient-to-r from-emerald-400 to-emerald-600 p-6 rounded-xl shadow-lg hover:shadow-2xl transform hover:-translate-y-1 transition cursor-pointer"
          >
            <h2 className="text-lg font-semibold text-white">🏎 Live Ride</h2>
            <p className="text-white mt-2">Manage your ongoing rides and track locations.</p>
          </div>

          <Link
            to="/driver/earnings"
            className="bg-gradient-to-r from-yellow-400 to-yellow-500 p-6 rounded-xl shadow-lg hover:shadow-2xl transform hover:-translate-y-1 transition"
          >
            <h2 className="text-lg font-semibold text-white">💰 Earnings</h2>
            <p className="text-white mt-2">Check your total earnings and trip stats.</p>
          </Link>

          <Link
            to="/driver/add-trip"
            className="bg-gradient-to-r from-blue-400 to-blue-600 p-6 rounded-xl shadow-lg hover:shadow-2xl transform hover:-translate-y-1 transition"
          >
            <h2 className="text-lg font-semibold text-white">➕ Add Pooling Trip</h2>
            <p className="text-white mt-2">Create a new ride pooling trip for students.</p>
          </Link>

          <Link
            to="/driver/my-trips"
            className="bg-gradient-to-r from-indigo-400 to-indigo-600 p-6 rounded-xl shadow-lg hover:shadow-2xl transform hover:-translate-y-1 transition"
          >
            <h2 className="text-lg font-semibold text-white">📋 My Trips</h2>
            <p className="text-white mt-2">Review your completed and ongoing trips.</p>
          </Link>
        </div>

        {/* Stats Section */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl shadow p-6 text-center">
            <h3 className="text-lg font-semibold text-gray-700">Total Trips</h3>
            <p className="text-2xl font-bold text-gray-900 mt-2">{totalTrips}</p>
          </div>
          <div className="bg-white rounded-xl shadow p-6 text-center">
            <h3 className="text-lg font-semibold text-gray-700">Pending Requests</h3>
            <p className="text-2xl font-bold text-gray-900 mt-2">{pendingRequests}</p>
          </div>
          <div className="bg-white rounded-xl shadow p-6 text-center">
            <h3 className="text-lg font-semibold text-gray-700">Today's Earnings</h3>
            <p className="text-2xl font-bold text-green-600 mt-2">₹{earningsToday}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DriverDashboard;