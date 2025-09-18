import React, { useEffect, useState } from "react";
import { db } from "../../firebase/firebase-config";
import { collection, onSnapshot } from "firebase/firestore";
import { useNavigate, Link, Routes, Route } from "react-router-dom";
import {
  LayoutDashboard,
  BarChart3,
  Wallet,
  LogOut,
  UserCircle2,
  Car,
  Users,
  TrendingUp,
} from "lucide-react";
import { query, orderBy } from "firebase/firestore";
export default function Analytics() {
  const [mostVisited, setMostVisited] = useState("Loading...");
  const [peakHours, setPeakHours] = useState([]);
  const [activeDrivers, setActiveDrivers] = useState(0);
  const [TotalStudents, setTotalStudents] = useState(0);

  useEffect(() => {
    // Listen to drivers collection
    // Active drivers
    const driversQuery = query(collection(db, "drivers"))
    const unsubDrivers = onSnapshot(driversQuery, (snapshot) => {
      setActiveDrivers(snapshot.docs.length);
    });
    // Listen to students collection
    const studentsQuery = collection(db, "students");
    const unsubStudents = onSnapshot(studentsQuery, (snapshot) => {
      setTotalStudents(snapshot.docs.length);
    });

    // Listen to bookings to calculate most visited & peak hours
    const unsubBookings = onSnapshot(collection(db, "bookings"), (snapshot) => {
      const destinations = {};
      const hours = {};

      snapshot.forEach((doc) => {
        const data = doc.data();
        if (data.destination) {
          destinations[data.destination] = (destinations[data.destination] || 0) + 1;
        }
        if (data.createdAt?.toDate) {
          const hour = data.createdAt.toDate().getHours();
          hours[hour] = (hours[hour] || 0) + 1;
        }
      });

      // Find most visited place
      const topDestination = Object.entries(destinations).sort((a, b) => b[1] - a[1])[0];
      setMostVisited(topDestination ? topDestination[0] : "No data");

      // Find peak hours
      const sortedHours = Object.entries(hours).sort((a, b) => b[1] - a[1]);
      setPeakHours(sortedHours.slice(0, 2).map(([h]) => `${h}:00`));
    });

    return () => {
      unsubDrivers();
      unsubStudents();
      unsubBookings();
    };
  }, []);

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center">
        📊 Analytics Dashboard
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Most Visited Place */}
        <div className="bg-white shadow-md rounded-2xl p-6 hover:scale-105 transition-transform">
          <h3 className="text-gray-600 text-sm font-semibold">Most Visited Place</h3>
          <p className="text-xl font-bold text-indigo-600 mt-2">{mostVisited}</p>
        </div>

        {/* Peak Hours */}
        <div className="bg-white shadow-md rounded-2xl p-6 hover:scale-105 transition-transform">
          <h3 className="text-gray-600 text-sm font-semibold">Peak Hours</h3>
          <div className="flex gap-3 mt-3">
            {peakHours.length > 0 ? (
              peakHours.map((hour, idx) => (
                <span
                  key={idx}
                  className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-sm font-medium"
                >
                  {hour}
                </span>
              ))
            ) : (
              <p className="text-gray-400">No Data</p>
            )}
          </div>
        </div>

        {/* Active Drivers */}
        <div className="bg-white shadow-md rounded-2xl p-6 hover:scale-105 transition-transform">
          <h3 className="text-gray-600 text-sm font-semibold">Active Drivers</h3>
          <p className="text-2xl font-bold text-green-600">{activeDrivers}</p>
        </div>

        {/* Active Students */}
        <div className="bg-white shadow-md rounded-2xl p-6 hover:scale-105 transition-transform">
          <h3 className="text-gray-600 text-sm font-semibold">Active Students</h3>
          <p className="text-2xl font-bold text-blue-600">{TotalStudents}</p>
        </div>
      </div>
    </div>
  );
}