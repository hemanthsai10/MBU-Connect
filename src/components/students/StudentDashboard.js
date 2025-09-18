import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { auth, db } from "../../firebase/firebase-config";
import { signOut } from "firebase/auth";
import {
  collection,
  onSnapshot,
  query,
  where,
  getDocs,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";

function StudentDashboard() {
  const location = useLocation();
  const navigate = useNavigate();

  const studentData = location.state?.studentData;

  const [rides, setRides] = useState([]);
  const [completedCount, setCompletedCount] = useState(0);
  const [activeCount, setActiveCount] = useState(0);

  // Redirect if no student data
  useEffect(() => {
    if (!studentData) {
      navigate("/student/login");
    }
  }, [studentData, navigate]);

  // Fetch rides
  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const ridesQuery = query(
      collection(db, "bookings"),
      where("studentId", "==", user.uid)
    );

    const unsubscribe = onSnapshot(ridesQuery, (snapshot) => {
      const allRides = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setRides(allRides);

      const completed = allRides.filter((r) => r.status === "completed").length;
      const active = allRides.filter(
        (r) =>
          r.status === "requested" ||
          r.status === "accepted" ||
          r.status === "ongoing"
      ).length;

      setCompletedCount(completed);
      setActiveCount(active);
    });

    return () => unsubscribe();
  }, []);

  // Logout function
  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/student/login");
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  // SOS function
  const handleSOS = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return alert("User not logged in!");

      // Find active trip if any
      const ridesQuery = query(
        collection(db, "bookings"),
        where("studentId", "==", user.uid),
        where("status", "in", ["requested", "accepted", "ongoing"])
      );
      const ridesSnapshot = await getDocs(ridesQuery);
      let activeTrip = ridesSnapshot.docs[0]?.data() || null;

      await addDoc(collection(db, "sosAlerts"), {
        studentId: user.uid,
        studentName: studentData.name,
        studentEmail: studentData.email,
        tripId: activeTrip?.id || null,
        tripStatus: activeTrip?.status || null,
        timestamp: serverTimestamp(),
      });

      alert("🚨 SOS sent! Authorities have been notified.");
    } catch (err) {
      console.error("SOS failed:", err);
      alert("Failed to send SOS. Please try again.");
    }
  };

  if (!studentData) return null;

  return (
    <div className="min-h-screen flex bg-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-md flex flex-col">
        <div className="p-6 text-center border-b border-gray-200">
          <h2 className="text-2xl font-extrabold text-indigo-600">✨ MBU Connect</h2>
          <p className="text-gray-700 mt-3 text-sm flex items-center justify-center">
            👤 {studentData.name}
          </p>
          <p className="text-gray-600 text-xs flex items-center justify-center mt-1">
            📧 {studentData.email}
          </p>
          {studentData.mobile && (
            <p className="text-gray-600 text-xs flex items-center justify-center mt-1">
              📱 {studentData.mobile}
            </p>
          )}
        </div>

        <nav className="flex-1 px-4 py-6 space-y-3">
          <Link
            to="/student/book"
            className="block px-4 py-3 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition"
          >
            Book an Auto
          </Link>
          <Link
            to="/student/tracking"
            className="block px-4 py-3 rounded-lg bg-purple-600 text-white font-medium hover:bg-purple-700 transition"
          >
            Live Tracking
          </Link>
          <Link
            to="/student/history"
            className="block px-4 py-3 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700 transition"
          >
            Trip History
          </Link>
          <Link
            to="/student/search-trip"
            className="block px-4 py-3 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 transition"
          >
            Search Pooling Trips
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
      <div className="flex-1 p-8 overflow-y-auto flex flex-col">
        {/* Hero Banner */}
        <div className="relative bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-8 shadow-lg text-white mb-10 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold">Welcome, {studentData.name} 👋</h1>
            <p className="mt-2 text-lg text-gray-200">
              Ready to book your next ride? Let’s get moving!
            </p>
            <Link
              to="/student/book"
              className="inline-block mt-6 bg-yellow-400 text-gray-900 font-semibold py-3 px-6 rounded-lg hover:bg-yellow-500 transition transform hover:scale-105 shadow-lg"
            >
              🚖 Book a Ride
            </Link>
          </div>
          <img
            src="https://cdn-icons-png.flaticon.com/512/854/854894.png"
            alt="Auto Ride"
            className="w-40 hidden md:block"
          />
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          <div className="bg-white rounded-xl p-6 shadow hover:shadow-lg transition transform hover:-translate-y-1">
            <h3 className="text-lg font-semibold text-gray-800">🚕 Trips Completed</h3>
            <p className="text-3xl font-bold text-indigo-600 mt-2">
              {completedCount}
            </p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow hover:shadow-lg transition transform hover:-translate-y-1">
            <h3 className="text-lg font-semibold text-gray-800">📍 Active Rides</h3>
            <p className="text-3xl font-bold text-green-600 mt-2">{activeCount}</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
          <Link
            to="/student/tracking"
            className="bg-purple-50 border-l-4 border-purple-600 p-6 rounded-xl shadow hover:shadow-lg transform hover:-translate-y-1 transition"
          >
            <h2 className="text-lg font-semibold text-purple-700">Live Tracking</h2>
            <p className="text-gray-600 mt-2">Track your rides in real time with GPS.</p>
          </Link>

          <Link
            to="/student/history"
            className="bg-green-50 border-l-4 border-green-600 p-6 rounded-xl shadow hover:shadow-lg transform hover:-translate-y-1 transition"
          >
            <h2 className="text-lg font-semibold text-green-700">Trip History</h2>
            <p className="text-gray-600 mt-2">
              View your completed trips and ride details.
            </p>
          </Link>

          <Link
            to="/student/search-trip"
            className="bg-blue-50 border-l-4 border-blue-600 p-6 rounded-xl shadow hover:shadow-lg transform hover:-translate-y-1 transition"
          >
            <h2 className="text-lg font-semibold text-blue-700">Search Pooling Trips</h2>
            <p className="text-gray-600 mt-2">
              Join pooling rides and save money with others.
            </p>
          </Link>
        </div>

        {/* 🚨 SOS Button at Bottom */}
        <div className="mt-auto">
          <button
            onClick={handleSOS}
            className="w-full py-4 rounded-xl bg-red-600 text-white font-bold text-lg hover:bg-red-700 transition shadow-lg"
          >
            🚨 Emergency SOS
          </button>
        </div>
      </div>
    </div>
  );
}

export default StudentDashboard;
