import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";

// Auth Components
import StudentSignup from "./components/auth/StudentSignup";
import StudentLogin from "./components/auth/StudentLogin";
import DriverSignup from "./components/auth/DriverSignup";
import DriverLogin from "./components/auth/DriverLogin";
import AdminSignup from "./components/auth/AdminSignup";
import AdminLogin from "./components/auth/AdminLogin";

// Student Dashboard & Pages
import StudentDashboard from "./components/students/StudentDashboard";
import BookingPage from "./components/students/BookingPage";
import TrackingPage from "./components/students/TrackingPage";
import HistoryPage from "./components/students/HistoryPage";
import Notifications from "./components/students/Notifications";
import SearchTrip from "./components/students/SearchTrip";
import TripDetails from "./components/students/TripDetails";
import TripCompleted from "./components/students/TripCompleted";

// Driver Dashboard & Pages
import DriverDashboard from "./components/drivers/DriverDashboard";
import RideRequests from "./components/drivers/RideRequests";
import LiveRide from "./components/drivers/LiveRide";
import Earnings from "./components/drivers/Earnings";
import MyTrips from "./components/drivers/MyTrips";
import AddTrip from "./components/drivers/AddTrip";
import TripDetailsDriver from "./components/drivers/TripDetailsDriver";
import DCompleted from "./components/drivers/TripCompleted";

// Admin Dashboard & Pages
import AdminDashboard from "./components/admin/AdminDashboard";
import Analytics from "./components/admin/Analytics";
import FareControl from "./components/admin/FareControl";

//SOS-Alerts
import SOSAlerts from "./components/admin/SosAlert";

// 🎯 Landing Page
function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-700 to-purple-800 text-white px-6">
      <h1 className="text-6xl font-extrabold mb-12 text-center animate-pulse drop-shadow-lg">
        🚦 MBU Connect
      </h1>
      <p className="text-xl mb-12 text-center max-w-xl animate-fade-in">
        Seamless rides for students, efficient trips for drivers, and admin control panel.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-12 w-full max-w-5xl">
        {/* Student Panel */}
        <div className="bg-gradient-to-tr from-indigo-500 to-indigo-700 rounded-3xl shadow-2xl p-10 flex flex-col items-center">
          <h2 className="text-3xl font-bold mb-4">Student</h2>
          <p className="text-center mb-6">Book rides, track autos, and view trip history</p>
          <div className="flex flex-col gap-4 w-full">
            <Link
              to="/student/login"
              className="bg-white text-indigo-700 py-3 px-6 rounded-full text-center"
            >
              Login
            </Link>
            <Link
              to="/student/signup"
              className="bg-white text-indigo-700 py-3 px-6 rounded-full text-center"
            >
              Signup
            </Link>
          </div>
        </div>

        {/* Driver Panel */}
        <div className="bg-gradient-to-tr from-green-500 to-green-700 rounded-3xl shadow-2xl p-10 flex flex-col items-center">
          <h2 className="text-3xl font-bold mb-4">Driver</h2>
          <p className="text-center mb-6">Accept rides, track trips, and manage earnings</p>
          <div className="flex flex-col gap-4 w-full">
            <Link
              to="/driver/login"
              className="bg-white text-green-700 py-3 px-6 rounded-full text-center"
            >
              Login
            </Link>
            <Link
              to="/driver/signup"
              className="bg-white text-green-700 py-3 px-6 rounded-full text-center"
            >
              Signup
            </Link>
          </div>
        </div>

        {/* Admin Panel */}
        <div className="bg-gradient-to-tr from-yellow-500 to-yellow-700 rounded-3xl shadow-2xl p-10 flex flex-col items-center">
          <h2 className="text-3xl font-bold mb-4">Admin</h2>
          <p className="text-center mb-6">Manage students, drivers, and trips</p>
          <div className="flex flex-col gap-4 w-full">
            <Link
              to="/admin/login"
              className="bg-white text-yellow-700 py-3 px-6 rounded-full text-center"
            >
              Login
            </Link>
            <Link
              to="/admin/signup"
              className="bg-white text-yellow-700 py-3 px-6 rounded-full text-center"
            >
              Signup
            </Link>
          </div>
        </div>
        
      </div>
    </div>
  );
}

// 🎯 Main App
function App() {
  return (
    <Router>
      <Routes>
        {/* Landing Page */}
        <Route path="/" element={<LandingPage />} />

        {/* Auth Routes */}
        <Route path="/student/signup" element={<StudentSignup />} />
        <Route path="/student/login" element={<StudentLogin />} />
        <Route path="/driver/signup" element={<DriverSignup />} />
        <Route path="/driver/login" element={<DriverLogin />} />
        <Route path="/admin/signup" element={<AdminSignup />} />
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Student Dashboard */}
        <Route path="/student/dashboard" element={<StudentDashboard />} />
        <Route path="/student/book" element={<BookingPage />} />
        <Route path="/student/tracking/:rideId" element={<TrackingPage />} />
        <Route path="/student/tracking" element={<TrackingPage />} />
        <Route path="/student/history" element={<HistoryPage />} />
        <Route path="/student/notifications" element={<Notifications />} />
        <Route path="/student/search-trip" element={<SearchTrip />} />
        <Route path="/student/trip/:id" element={<TripDetails />} />
        <Route path="/student/TripCompleted" element={<TripCompleted />} />

        {/* Driver Dashboard */}
        <Route path="/driver/dashboard" element={<DriverDashboard />} />
        <Route path="/driver/requests" element={<RideRequests />} />
        <Route path="/driver/live-ride/:rideId" element={<LiveRide />} />
        <Route path="/driver/earnings" element={<Earnings />} />
        <Route path="/driver/my-trips" element={<MyTrips />} />
        <Route path="/driver/add-trip" element={<AddTrip />} />
        <Route path="/driver/trip/:id" element={<TripDetailsDriver />} />
        <Route path="/driver/TripCompleted" element={<DCompleted />} />

        {/* Admin Dashboard & Subpages */}
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/dashboard/analytics" element={<Analytics />} />
        <Route path="/admin/dashboard/fare-control" element={<FareControl />} />

        {/*SOS-Alerts*/}  
        <Route path="/admin/SosAlert" element={<SOSAlerts />} />
        {/* Fallback */}
        <Route path="*" element={<LandingPage />} />
      </Routes>
    </Router>
  );
}

export default App;
