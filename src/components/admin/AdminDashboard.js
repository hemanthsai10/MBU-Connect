// components/admin/AdminDashboard.js
import React, { useEffect, useState } from "react";
import { auth, db } from "../../firebase/firebase-config";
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
import { collection, query, orderBy, onSnapshot } from "firebase/firestore";

// Dashboard Home Content
function DashboardHome() {
   const [totalRides, setTotalRides] = useState(0);
  const [activeDrivers, setActiveDrivers] = useState(0);
  const [totalStudents, setTotalStudents] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [sosAlerts, setSosAlerts] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);

/*  useEffect(() => {
    //Bookings
    const bookingsQuery = collection(db, "bookings");
    const unsubscribeBookings = onSnapshot(bookingsQuery, (snapshot) => {
      const allRides = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setTotalRides(allRides.length);

      // Calculate revenue from completed rides
      const revenue = allRides
        .filter((r) => r.status === "completed" && r.fare)
        .reduce((sum, r) => sum + r.fare, 0);
      setTotalRevenue(revenue);
    });

    // Active drivers
    const driversQuery = query(collection(db, "drivers"))
    const unsubscribeDrivers = onSnapshot(driversQuery, (snapshot) => {
      setActiveDrivers(snapshot.docs.length);
    });
        // Total students
    const studentsQuery = collection(db, "students");
    const unsubscribeStudents = onSnapshot(studentsQuery, (snapshot) => {
      setTotalStudents(snapshot.docs.length);
    });

    const rideActivities = allRides
        .sort((a, b) => b.timestamp?.seconds - a.timestamp?.seconds) // newest first
        .slice(0, 5)
        .map((r) => {
          if (r.status === "completed") {
            return `✅ Ride #${r.id} completed by Driver ${r.driverName || "N/A"}`;
          } else if (r.status === "requested") {
            return `🕒 New ride request from Student ${r.studentName}`;
          } else {
            return `ℹ️ Ride #${r.id} status: ${r.status}`;
          }
        });
      setRecentActivity(rideActivities);

    // Listen for real-time SOS alerts
    const q = query(collection(db, "sosAlerts"), orderBy("timestamp", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const alerts = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setSosAlerts(alerts);
    });
    return () => unsubscribe();
  }, []);
*/
useEffect(() => {
  // Bookings
  const bookingsQuery = collection(db, "bookings");
  const unsubscribeBookings = onSnapshot(bookingsQuery, (snapshot) => {
    const allRides = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    setTotalRides(allRides.length);

    // Calculate revenue from completed rides
    const revenue = allRides
      .filter((r) => r.status === "completed" && r.fare)
      .reduce((sum, r) => sum + r.fare, 0);
    setTotalRevenue(revenue);

    // Update recent activity
    const rideActivities = allRides
      .sort((a, b) => b.timestamp?.seconds - a.timestamp?.seconds) // newest first
      .slice(0, 5)
      .map((r) => {
        if (r.status === "completed") {
          return `✅ Ride #${r.id} completed by Driver ${r.driverName || "N/A"}`;
        } else if (r.status === "requested") {
          return `🕒 New ride request from Student ${r.studentName}`;
        } else {
          return `ℹ️ Ride #${r.id} status: ${r.status}`;
        }
      });
    setRecentActivity(rideActivities);
  });

  // Active drivers
  const driversQuery = collection(db, "drivers");
  const unsubscribeDrivers = onSnapshot(driversQuery, (snapshot) => {
    setActiveDrivers(snapshot.docs.length);
  });

  // Total students
  const studentsQuery = collection(db, "students");
  const unsubscribeStudents = onSnapshot(studentsQuery, (snapshot) => {
    setTotalStudents(snapshot.docs.length);
  });

  // SOS alerts
  const sosQuery = query(collection(db, "sosAlerts"), orderBy("timestamp", "desc"));
  const unsubscribeSOS = onSnapshot(sosQuery, (snapshot) => {
    const alerts = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    setSosAlerts(alerts);
  });

  return () => {
    unsubscribeBookings();
    unsubscribeDrivers();
    unsubscribeStudents();
    unsubscribeSOS();
  };
}, []);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
        📊 Overview Dashboard
      </h2>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-indigo-100 p-5 rounded-xl shadow hover:shadow-lg transition">
          <div className="flex items-center gap-3">
            <Car className="text-indigo-600" size={32} />
            <h3 className="text-lg font-semibold">Total Rides</h3>
          </div>
          <p className="text-2xl font-bold mt-2">{totalRides}  🚖</p>
        </div>

        <div className="bg-green-100 p-5 rounded-xl shadow hover:shadow-lg transition">
          <div className="flex items-center gap-3">
            <Users className="text-green-600" size={32} />
            <h3 className="text-lg font-semibold">Active Drivers</h3>
          </div>
          <p className="text-2xl font-bold mt-2">{activeDrivers} 👨‍✈️</p>
        </div>

        <div className="bg-yellow-100 p-5 rounded-xl shadow hover:shadow-lg transition">
          <div className="flex items-center gap-3">
            <Wallet className="text-yellow-600" size={32} />
            <h3 className="text-lg font-semibold">Revenue</h3>
          </div>
          <p className="text-2xl font-bold mt-2">₹{totalRevenue.toLocaleString()} 💰</p>
        </div>

        <div className="bg-pink-100 p-5 rounded-xl shadow hover:shadow-lg transition">
          <div className="flex items-center gap-3">
            <TrendingUp className="text-pink-600" size={32} />
            <h3 className="text-lg font-semibold">Students</h3>
          </div>
          <p className="text-2xl font-bold mt-2">{totalStudents} 🎓</p>
        </div>
      </div>

      {/* Activity Section */}
      <div className="bg-gray-50 p-6 rounded-xl shadow mb-6">
        <h3 className="text-lg font-bold mb-4">📈 Recent Activity</h3>
        <ul className="space-y-3 text-gray-700">
          {recentActivity.length === 0 ? (
            <li>No recent activity</li>
          ) : (
            recentActivity.map((act, idx) => <li key={idx}>{act}</li>)
          )}
        </ul>
      </div>

      {/* SOS Alerts Section */}
      <div className="bg-red-50 p-6 rounded-xl shadow">
        <h3 className="text-lg font-bold mb-4 text-red-600">🚨 SOS Alerts</h3>
        {sosAlerts.length === 0 ? (
          <p className="text-gray-600">No active SOS alerts.</p>
        ) : (
          <ul className="space-y-3">
            {sosAlerts.map((alert) => (
              <li key={alert.id} className="p-4 border rounded-lg bg-red-100">
                <p>
                  <strong>Student:</strong> {alert.studentName} ({alert.studentEmail})
                </p>
                {alert.tripId && (
                  <p>
                    <strong>Trip ID:</strong> {alert.tripId} | <strong>Status:</strong> {alert.tripStatus}
                  </p>
                )}
                <p><strong>Time:</strong> {alert.timestamp?.toDate().toLocaleString()}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// Main Admin Dashboard
export default function AdminDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((currentUser) => {
      if (currentUser) setUser(currentUser);
      else navigate("/admin/login");
    });
    return () => unsubscribe();
  }, [navigate]);

  if (!user) return <p className="text-center text-gray-600 mt-10">Loading...</p>;

  const handleLogout = async () => {
    await auth.signOut();
    navigate("/admin/login");
  };

  return (
    <div className="min-h-screen flex bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white">
      {/* Sidebar */}
      <aside className="w-72 bg-gray-900/95 backdrop-blur-md p-6 flex flex-col shadow-xl">
        {/* Branding */}
        <div className="flex items-center gap-3 mb-10">
          <span className="text-3xl">🚖</span>
          <h2 className="text-2xl font-bold">Ride Admin</h2>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-3">
          <Link
            to="/admin/dashboard"
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-indigo-600 transition"
          >
            <LayoutDashboard size={22} /> <span>🏠 Dashboard Home</span>
          </Link>
          <Link
            to="/admin/dashboard/analytics"
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-indigo-600 transition"
          >
            <BarChart3 size={22} /> <span>📊 Analytics</span>
          </Link>
          <Link
            to="/admin/dashboard/fare-control"
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-indigo-600 transition"
          >
            <Wallet size={22} /> <span>💰 Fare Control</span>
          </Link>
          <Link
            to="/admin/SosAlert" 
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-indigo-600 transition"
            >
              <Wallet size={22} /> <span>🚨 SOS Alerts</span >
            </Link>
        </nav>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 mt-8 p-3 rounded-lg bg-red-600 hover:bg-red-700 transition"
        >
          <LogOut size={22} /> <span>🚪 Logout</span>
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 bg-gray-100 text-gray-900 overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-extrabold flex items-center gap-2">
            👋 Welcome, Admin!
          </h1>

          {/* Profile Section */}
          <div className="flex items-center gap-3 bg-white shadow-md px-4 py-2 rounded-full">
            <UserCircle2 size={40} className="text-indigo-600" />
            <div>
              <p className="font-semibold">{user.email}</p>
              <p className="text-sm text-gray-500">Administrator</p>
            </div>
          </div>
        </div>

        {/* Child routes */}
        <div className="bg-white p-6 rounded-2xl shadow-lg min-h-[70vh]">
          <Routes>
            <Route index element={<DashboardHome />} />
            <Route path="analytics" element={<p>📊 Analytics Coming Soon...</p>} />
            <Route path="fare-control" element={<p>💰 Fare Control Settings...</p>} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
