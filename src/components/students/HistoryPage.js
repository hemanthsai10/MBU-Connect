import React, { useEffect, useState } from "react";
import { db, auth } from "../../firebase/firebase-config";
import { collection, onSnapshot, query, where } from "firebase/firestore";

function HistoryPage() {
  const [rides, setRides] = useState([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("latest");

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    // 🔹 Filter rides by studentId
    const ridesQuery = query(
      collection(db, "bookings"),
      where("studentId", "==", user.uid)
    );

    const unsubscribe = onSnapshot(ridesQuery, (snapshot) => {
      setRides(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    });

    return () => unsubscribe();
  }, []);

  // Normalize statuses
  const normalizeStatus = (status) => {
    if (!status) return "unknown";
    const s = status.toLowerCase().trim();
    if (s === "rejected") return "rejected";
    if (s === "expired") return "expired";
    return s;
  };

  // Filter + search
  const filteredRides = rides.filter((ride) => {
    const status = normalizeStatus(ride.status);
    const matchesFilter = filter === "all" || status === filter;
    const matchesSearch =
      ride.source?.toLowerCase().includes(search.toLowerCase()) ||
      ride.destination?.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  // Sort rides
  const sortedRides = [...filteredRides].sort((a, b) => {
    if (sort === "latest") return (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0);
    if (sort === "oldest") return (a.createdAt?.seconds || 0) - (b.createdAt?.seconds || 0);
    if (sort === "fareLow") return (a.fare || 0) - (b.fare || 0);
    if (sort === "fareHigh") return (b.fare || 0) - (a.fare || 0);
    return 0;
  });

  // Pagination
  const totalPages = Math.ceil(sortedRides.length / itemsPerPage);
  const paginatedRides = sortedRides.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getStatusStyle = (status) => {
    switch (normalizeStatus(status)) {
      case "completed":
        return "text-green-600";
      case "rejected":
        return "text-red-600";
      case "ongoing":
        return "text-yellow-600";
      case "expired":
        return "text-orange-500";
      case "accepted":
        return "text-blue-600";
      default:
        return "text-gray-600";
    }
  };

  const getStatusIcon = (status) => {
    switch (normalizeStatus(status)) {
      case "completed":
        return "✅";
      case "rejected":
        return "❌";
      case "ongoing":
        return "⏳";
      case "expired":
        return "🟡";
      case "accepted":
        return "🟢";
      default:
        return "❔";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white p-6">
      <h2 className="text-3xl font-bold text-center text-blue-700 mb-8">
        📝 Trip History
      </h2>

      {/* Search + Filters + Sort */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <input
          type="text"
          placeholder="🔍 Search by source or destination..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
          className="w-full md:w-1/3 px-4 py-2 rounded-full border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
        />

        <div className="flex gap-3 flex-wrap justify-center">
          {["all", "completed", "rejected", "ongoing", "expired", "accepted"].map(
            (status) => (
              <button
                key={status}
                onClick={() => {
                  setFilter(status);
                  setCurrentPage(1);
                }}
                className={`px-4 py-2 rounded-full text-sm font-medium shadow-md transition-all 
                ${
                  filter === status
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            )
          )}
        </div>

        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            setCurrentPage(1);
          }}
          className="px-4 py-2 rounded-full border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
        >
          <option value="latest">📅 Latest First</option>
          <option value="oldest">📅 Oldest First</option>
          <option value="fareLow">💰 Fare: Low → High</option>
          <option value="fareHigh">💰 Fare: High → Low</option>
        </select>
      </div>

      {paginatedRides.length === 0 ? (
        <p className="text-center text-gray-500">No trips found.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {paginatedRides.map((ride) => (
            <div
              key={ride.id}
              className="p-5 bg-white shadow-lg rounded-2xl border border-gray-100 hover:shadow-xl transition-transform transform hover:-translate-y-1"
            >
              <div className="flex items-center justify-between mb-3">
                <span
                  className={`text-sm font-semibold ${getStatusStyle(ride.status)}`}
                >
                  {getStatusIcon(ride.status)}{" "}
                  {normalizeStatus(ride.status).charAt(0).toUpperCase() +
                    normalizeStatus(ride.status).slice(1)}
                </span>
                <span className="text-lg font-bold text-green-600">
                  ₹{ride.fare}
                </span>
              </div>

              <div className="text-gray-700 space-y-1">
                <p>
                  <span className="font-medium text-gray-900">From:</span>{" "}
                  {ride.source}
                </p>
                <p>
                  <span className="font-medium text-gray-900">To:</span>{" "}
                  {ride.destination}
                </p>
                {ride.createdAt && (
                  <p className="text-sm text-gray-500">
                    📅 {new Date(ride.createdAt.seconds * 1000).toLocaleString()}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center mt-8 gap-2">
          <button
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            disabled={currentPage === 1}
            className="px-4 py-2 rounded-md border border-gray-300 bg-white text-gray-600 disabled:opacity-50 hover:bg-gray-100"
          >
            ⬅ Prev
          </button>

          {[...Array(totalPages)].map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentPage(i + 1)}
              className={`px-4 py-2 rounded-md border text-sm font-medium 
                ${
                  currentPage === i + 1
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white text-gray-600 border-gray-300 hover:bg-gray-100"
                }`}
            >
              {i + 1}
            </button>
          ))}

          <button
            onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="px-4 py-2 rounded-md border border-gray-300 bg-white text-gray-600 disabled:opacity-50 hover:bg-gray-100"
          >
            Next ➡
          </button>
        </div>
      )}
    </div>
  );
}

export default HistoryPage;
