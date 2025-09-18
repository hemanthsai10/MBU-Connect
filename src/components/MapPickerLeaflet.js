import React, { useEffect, useState } from "react";
import { Marker, Polyline, useMap } from "react-leaflet";
import L from "leaflet";

// Optional: custom marker icon
const defaultIcon = new L.Icon({
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

function MapPickerLeaflet({ source, destination, sourcePlace, destPlace, setDistance }) {
  const map = useMap();
  const [sourcePos, setSourcePos] = useState(null); // {lat, lng}
  const [destPos, setDestPos] = useState(null);
  const [route, setRoute] = useState([]);

  // Geocode address to lat/lng (fallback only)
  const geocode = async (address) => {
    if (!address) return null;
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}`
      );
      if (!res.ok) return null;
      const data = await res.json();
      if (data.length > 0) {
        return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
      }
      return null;
    } catch (err) {
      console.error("Geocoding error:", err);
      return null;
    }
  };

  // Fetch route from OSRM. start/end must be { lat, lng }
  const fetchRoute = async (start, end) => {
    if (!start || !end) {
      setRoute([]);
      return;
    }
    try {
      // OSRM expects lon,lat order
      const url = `https://router.project-osrm.org/route/v1/driving/${start.lng},${start.lat};${end.lng},${end.lat}?overview=full&geometries=geojson`;
      const res = await fetch(url);
      if (!res.ok) {
        console.error("OSRM fetch failed", res.status);
        return;
      }
      const data = await res.json();
      if (data.routes && data.routes.length > 0) {
        // convert OSRM [lng,lat] to Leaflet [lat,lng]
        const coords = data.routes[0].geometry.coordinates.map(([lng, lat]) => [lat, lng]);
        setRoute(coords);
        const km = data.routes[0].distance / 1000;
        setDistance(km);

        // fit map to route bounds
        if (map && coords.length) {
          map.fitBounds(coords, { padding: [50, 50] });
        }
      } else {
        console.warn("No route returned from OSRM:", data);
        setRoute([]);
      }
    } catch (err) {
      console.error("Routing error:", err);
      setRoute([]);
    }
  };

  // Whenever source/destination or their selected places change, update positions and route.
  useEffect(() => {
    let mounted = true;
    const updateMap = async () => {
      // prefer exact coords from suggestions (sourcePlace/destPlace)
      let sPos = sourcePlace ? { lat: sourcePlace.lat, lng: sourcePlace.lng } : null;
      let dPos = destPlace ? { lat: destPlace.lat, lng: destPlace.lng } : null;

      // fallback: geocode the typed address if coords not available
      if (!sPos && source) sPos = await geocode(source);
      if (!dPos && destination) dPos = await geocode(destination);

      if (!mounted) return;
      setSourcePos(sPos);
      setDestPos(dPos);

      if (sPos && dPos) {
        await fetchRoute(sPos, dPos);
      } else {
        setRoute([]);
        setDistance(0);
      }
    };

    updateMap();
    return () => {
      mounted = false;
    };
    // include sourcePlace/destPlace so that selecting suggestions triggers immediate exact route
  }, [source, destination, sourcePlace, destPlace]);

  return (
    <>
      {/* Marker expects [lat, lng] */}
      {sourcePos && <Marker position={[sourcePos.lat, sourcePos.lng]} icon={defaultIcon} />}
      {destPos && <Marker position={[destPos.lat, destPos.lng]} icon={defaultIcon} />}
      {route.length > 0 && <Polyline positions={route} pathOptions={{ color: "blue" }} />}
    </>
  );
}

export default MapPickerLeaflet;