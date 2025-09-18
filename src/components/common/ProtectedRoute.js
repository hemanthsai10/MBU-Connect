import React, { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../../firebase/firebase-config";

// Role → login & dashboard paths
const roleToLogin = {
  student: "/student/login",
  driver: "/driver/login",
  admin: "/admin/login",
};

const roleToDashboard = {
  student: "/student/dashboard",
  driver: "/driver/dashboard",
  admin: "/admin/dashboard",
};

export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const location = useLocation();

  useEffect(() => {
    let isMounted = true;

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!isMounted) return;

      setUser(currentUser);

      if (!currentUser) {
        setRole(null);
        setLoading(false);
        return;
      }

      // Fetch role from users collection
      try {
        const userDoc = await getDoc(doc(db, "users", currentUser.uid));
        setRole(userDoc.exists() ? userDoc.data().role : null);
      } catch (err) {
        console.error("Failed to fetch role:", err);
        setRole(null);
      } finally {
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading…</div>;

  if (!user) {
    const loginPath = allowedRoles.length > 0 ? roleToLogin[allowedRoles[0]] ?? "/" : "/";
    return <Navigate to={loginPath} state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0 && (!role || !allowedRoles.includes(role))) {
    const dashboardPath = roleToDashboard[role] ?? "/";
    return <Navigate to={dashboardPath} replace />;
  }

  return children;
}
