import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../../firebase/firebase-config";
import { doc, getDoc } from "firebase/firestore";

export default function TripCompleted() {
  const navigate = useNavigate();
  /*const [role, setRole] = useState(null);

  useEffect(() => {
    const fetchUserRole = async () => {
      const user = auth.currentUser;
      if (!user) {
        // If no user logged in, redirect to landing or login
        navigate("/", { replace: true });
        return;
      }
      try {
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists()) setRole(userDoc.data().role);
        else {
          // Default role fallback or redirect
          navigate("/", { replace: true });
        }
      } catch (err) {
        console.error("Error fetching user role:", err);
        navigate("/", { replace: true });
      }
    };
    fetchUserRole();

  }, [navigate]);*/

  const handleGoToDashboard = () => {
    navigate("/driver/dashboard");
  };

  return (
    <div style={{ padding: 20, textAlign: "center" }}>
      <h1 className="text-4xl font-bold mb-4 text-green-600">🎉 Trip Completed!</h1>
      <p>Your trip has been successfully completed.</p>
      <button
        onClick={handleGoToDashboard}
        className="mt-6 px-6 py-3 bg-blue-600 text-white rounded-lg"
      >
        Go to Dashboard
      </button> 
    </div>
  );
}
