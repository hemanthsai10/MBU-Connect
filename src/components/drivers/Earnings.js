import React, { useEffect, useState } from "react";
import { db, auth } from "../../firebase/firebase-config";
import { collection, query, where, onSnapshot } from "firebase/firestore";

export default function Earnings() {
  const [todayEarnings, setTodayEarnings] = useState(0);
  const [weekEarnings, setWeekEarnings] = useState(0);
  const [rides, setRides] = useState([]);

  const user = auth.currentUser;

  useEffect(() => {
    if (!user) return;

    // Listen to driver's completed rides
    const ridesRef = collection(db, "bookings");
    const q = query(
      ridesRef,
      where("driverId", "==", user.uid),
      where("status", "==", "completed")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const completedRides = snapshot.docs.map((doc) => doc.data());
      setRides(completedRides);

      // Calculate earnings
      const today = new Date();
      const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay()));

      let todaySum = 0;
      let weekSum = 0;

      completedRides.forEach((ride) => {
        const rideTime = ride.createdAt?.toDate?.() || ride.createdAt;
        if (!rideTime) return;

        if (rideTime >= startOfDay) todaySum += ride.fare || 0;
        if (rideTime >= startOfWeek) weekSum += ride.fare || 0;
      });

      setTodayEarnings(todaySum);
      setWeekEarnings(weekSum);
    });

    return () => unsubscribe();
  }, [user]);

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>💰 Driver Earnings Dashboard</h2>
      
      <div style={styles.cardsContainer}>
        <div style={{ ...styles.card, background: "linear-gradient(135deg, #34d399, #059669)" }}>
          <h3>Today</h3>
          <p>₹{todayEarnings.toFixed(2)}</p>
        </div>

        <div style={{ ...styles.card, background: "linear-gradient(135deg, #3b82f6, #2563eb)" }}>
          <h3>This Week</h3>
          <p>₹{weekEarnings.toFixed(2)}</p>
        </div>

        <div style={{ ...styles.card, background: "linear-gradient(135deg, #facc15, #ca8a04)" }}>
          <h3>Total Rides</h3>
          <p>{rides.length}</p>
        </div>
      </div>

      {/* Optional: Table of recent rides */}
      <div style={styles.tableContainer}>
        <h3>Recent Completed Rides</h3>
        <table style={styles.table}>
          <thead>
            <tr>
              <th>Pickup</th>
              <th>Drop</th>
              <th>Fare (₹)</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {rides
              .slice(-5)
              .reverse()
              .map((ride, idx) => (
                <tr key={idx}>
                  <td>{ride.source}</td>
                  <td>{ride.destination}</td>
                  <td>{ride.fare.toFixed(2)}</td>
                  <td>{ride.createdAt?.toDate?.().toLocaleString()}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Inline professional styles
const styles = {
  container: {
    padding: "30px",
    fontFamily: "Arial, sans-serif",
    background: "#f0f4f8",
    minHeight: "100vh",
  },
  heading: {
    fontSize: "28px",
    marginBottom: "20px",
    color: "#1f2937",
    textAlign: "center",
  },
  cardsContainer: {
    display: "flex",
    justifyContent: "space-around",
    gap: "20px",
    flexWrap: "wrap",
    marginBottom: "30px",
  },
  card: {
    flex: "1 1 200px",
    padding: "25px",
    borderRadius: "15px",
    color: "#fff",
    textAlign: "center",
    boxShadow: "0 10px 20px rgba(0,0,0,0.1)",
    transition: "transform 0.2s, box-shadow 0.2s",
  },
  tableContainer: {
    maxWidth: "900px",
    margin: "0 auto",
    background: "#fff",
    padding: "20px",
    borderRadius: "15px",
    boxShadow: "0 5px 15px rgba(0,0,0,0.1)",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
  },
  th: {
    textAlign: "left",
    padding: "10px",
    borderBottom: "1px solid #ddd",
  },
  td: {
    padding: "10px",
    borderBottom: "1px solid #eee",
  },
};