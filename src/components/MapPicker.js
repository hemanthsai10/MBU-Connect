import React, { useState } from "react";
import { GoogleMap, LoadScript, Marker, Autocomplete, DirectionsRenderer } from "@react-google-maps/api";

const MapPicker = ({ source, setSource, destination, setDestination, setDistance }) => {
  const [sourcePos, setSourcePos] = useState(null);
  const [destPos, setDestPos] = useState(null);
  const [directions, setDirections] = useState(null);

  const onPlaceChanged = (autocomplete, type) => {
    const place = autocomplete.getPlace();
    if (!place.geometry) return;

    const location = place.geometry.location;
    const latLng = { lat: location.lat(), lng: location.lng() };

    if (type === "source") {
      setSource(place.formatted_address);
      setSourcePos(latLng);
    } else {
      setDestination(place.formatted_address);
      setDestPos(latLng);
    }

    if ((type === "source" && destPos) || (type === "destination" && sourcePos)) {
      calculateRoute(type === "source" ? latLng : sourcePos, type === "source" ? destPos : latLng);
    }
  };

  const calculateRoute = (origin, destination) => {
    const directionsService = new window.google.maps.DirectionsService();
    directionsService.route(
      { origin, destination, travelMode: "DRIVING" },
      (result, status) => {
        if (status === "OK") {
          setDirections(result);
          const km = result.routes[0].legs[0].distance.value / 1000;
          setDistance(km);
        }
      }
    );
  };

  return (
    <LoadScript googleMapsApiKey="AIzaSyBsJrTsOStcHZL1yWEHhCCCLV_b0_6PpeU" libraries={["places"]}>
      <div style={{ marginBottom: "10px" }}>
        <Autocomplete onPlaceChanged={(autocomplete) => onPlaceChanged(autocomplete, "source")}>
          <input type="text" placeholder="Source" value={source} readOnly style={{ width: "100%", padding: "8px" }} />
        </Autocomplete>
      </div>

      <div style={{ marginBottom: "10px" }}>
        <Autocomplete onPlaceChanged={(autocomplete) => onPlaceChanged(autocomplete, "destination")}>
          <input type="text" placeholder="Destination" value={destination} readOnly style={{ width: "100%", padding: "8px" }} />
        </Autocomplete>
      </div>

      <GoogleMap
        mapContainerStyle={{ height: "400px", width: "100%" }}
        center={sourcePos || { lat: 17.385, lng: 78.486 }}
        zoom={13}
      >
        {sourcePos && <Marker position={sourcePos} />}
        {destPos && <Marker position={destPos} />}
        {directions && <DirectionsRenderer directions={directions} />}
      </GoogleMap>
    </LoadScript>
  );
};

export default MapPicker;