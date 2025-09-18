import React from "react";
import { useNavigate } from "react-router-dom";

export default function TripCompleted() {
  const navigate = useNavigate();

  return (
    <div style={{ padding: 20, textAlign: "center" }}>
      <h1 className="text-4xl font-bold mb-4 text-green-600">🎉 Trip Completed!</h1>
      <p>Your trip has been successfully completed.</p>
      <button
        onClick={() => navigate("/student/dashboard")} // or /driver/dashboard depending on user role
        className="mt-6 px-6 py-3 bg-blue-600 text-white rounded-lg"
      >
        Go to Dashboard
      </button>
    </div>
  );
}
