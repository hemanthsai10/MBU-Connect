import React, { useState } from "react";
import { db } from "../firebase-config"; // adjust path if needed
import { collection, query, where, getDocs } from "firebase/firestore";

const SearchPlaces = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      setError("Please enter a search term");
      setSearchResults([]);
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Convert to lowercase for case-insensitive search
      const q = query(
        collection(db, "places"),
        where("nameLower", "==", searchTerm.toLowerCase())
      );

      const querySnapshot = await getDocs(q);
      const results = [];
      querySnapshot.forEach((doc) => results.push({ id: doc.id, ...doc.data() }));

      if (results.length === 0) {
        setError("No places found");
      }

      setSearchResults(results);
    } catch (err) {
      console.error("Error searching places:", err);
      setError("Something went wrong while searching.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-md mx-auto">
      <h2 className="text-2xl font-bold mb-4">Search Places</h2>

      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Enter place name"
          className="flex-1 border rounded px-3 py-2"
        />
        <button
          onClick={handleSearch}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Search
        </button>
      </div>

      {loading && <p className="text-gray-500">Searching...</p>}
      {error && <p className="text-red-500">{error}</p>}

      <ul className="mt-4">
        {searchResults.map((place) => (
          <li key={place.id} className="border p-3 mb-2 rounded shadow">
            <h3 className="font-semibold">{place.name}</h3>
            <p className="text-sm text-gray-600">{place.description}</p>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default SearchPlaces;
