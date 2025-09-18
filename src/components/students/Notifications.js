import React, { useEffect, useState } from "react";
import { db } from "../../firebase/firebase-config";
import { collection, getDocs } from "firebase/firestore";

function Notifications() {
  const [notifs, setNotifs] = useState([]);

  useEffect(() => {
    const fetchNotifs = async () => {
      const snapshot = await getDocs(collection(db, "notifications"));
      setNotifs(snapshot.docs.map((doc) => doc.data()));
    };
    fetchNotifs();
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <h2>🔔 Notifications</h2>
      {notifs.map((n, i) => (
        <p key={i}>{n.message}</p>
      ))}
    </div>
  );
}

export default Notifications;
