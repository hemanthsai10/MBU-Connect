import React, { useEffect, useRef, useState } from "react";

export default function DriverModule({
  pickupConfirmed = false,
  studentId = null,
  driverId = null,
  getCurrentLocation = null,
  minutesBeforeIvr = 10,
  responseWindowMinutes = 2,
}) {
  const [minutesStayed, setMinutesStayed] = useState(0);
  const [ivrInitiated, setIvrInitiated] = useState(false);
  const [sosSent, setSosSent] = useState(false);
  const [driverResponded, setDriverResponded] = useState(false);
  const [statusLog, setStatusLog] = useState([]);

  const timerRef = useRef(null);
  const lastLocationRef = useRef(null);
  const pollingRef = useRef(null);

  function log(msg) {
    setStatusLog((s) => [
      `${new Date().toLocaleTimeString()}: ${msg}`,
      ...s.slice(0, 49),
    ]);
  }

  function isSameLocation(locA, locB, thresholdMeters = 50) {
    if (!locA || !locB) return false;
    const toRad = (deg) => (deg * Math.PI) / 180;
    const R = 6371000;
    const dLat = toRad(locB.lat - locA.lat);
    const dLon = toRad(locB.lng - locA.lng);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(locA.lat)) *
        Math.cos(toRad(locB.lat)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const d = R * c;
    return d <= thresholdMeters;
  }

  async function callIvr(driverId, studentId) {
    try {
      const res = await fetch("/api/ivr-call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ driverId, studentId }),
      });
      if (!res.ok) throw new Error("IVR endpoint failed");
      const json = await res.json();
      log(`IVR initiated (callSid=${json.callSid || "unknown"})`);
      return json;
    } catch (err) {
      log(`IVR initiation error: ${err.message}`);
      return null;
    }
  }

  async function sendSos(driverId, studentId, reason = "No response to IVR") {
    try {
      const res = await fetch("/api/send-sos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ driverId, studentId, reason }),
      });
      if (!res.ok) throw new Error("SOS endpoint failed");
      const json = await res.json();
      log(`SOS sent (ticket=${json.ticketId || "unknown"})`);
      return json;
    } catch (err) {
      log(`SOS error: ${err.message}`);
      return null;
    }
  }

  async function checkDriverResponse(driverId) {
    try {
      const res = await fetch(`/api/driver-status?driverId=${encodeURIComponent(driverId)}`);
      if (!res.ok) throw new Error("driver-status failed");
      const json = await res.json();
      return json.responded === true;
    } catch (err) {
      log(`Driver status poll error: ${err.message}`);
      return false;
    }
  }

  useEffect(() => {
    if (!pickupConfirmed) {
      clearInterval(timerRef.current);
      clearInterval(pollingRef.current);
      lastLocationRef.current = null;
      setMinutesStayed(0);
      setIvrInitiated(false);
      setSosSent(false);
      setDriverResponded(false);
      log("Waiting for pickup confirmation...");
      return;
    }

    log("Pickup confirmed — starting location checks");

    (async () => {
      if (typeof getCurrentLocation === "function") {
        try {
          const loc = await getCurrentLocation();
          lastLocationRef.current = loc;
          log(`Captured initial location (${loc.lat.toFixed(5)}, ${loc.lng.toFixed(5)})`);
        } catch (err) {
          log("Failed to read initial location");
        }
      }
    })();

    timerRef.current = setInterval(async () => {
      let same = true;
      if (typeof getCurrentLocation === "function") {
        try {
          const loc = await getCurrentLocation();
          if (!lastLocationRef.current) lastLocationRef.current = loc;
          same = isSameLocation(lastLocationRef.current, loc);
        } catch (err) {
          same = true;
        }
      }

      if (same) {
        setMinutesStayed((m) => m + 1);
      } else {
        setMinutesStayed(0);
        try {
          const loc = await getCurrentLocation();
          lastLocationRef.current = loc;
          log("Location changed — resetting counter");
        } catch (err) {}
      }
    }, 60 * 1000);

    return () => clearInterval(timerRef.current);
  }, [pickupConfirmed, getCurrentLocation]);

  useEffect(() => {
    if (ivrInitiated || sosSent || driverResponded) return;
    if (!pickupConfirmed) return;
    if (minutesStayed >= minutesBeforeIvr) {
      (async () => {
        setIvrInitiated(true);
        log(`Threshold reached (${minutesStayed} min) — initiating IVR`);
        await callIvr(driverId, studentId);

        let waited = 0;
        const interval = 10;
        const maxSeconds = responseWindowMinutes * 60;

        pollingRef.current = setInterval(async () => {
          waited += interval;
          const responded = await checkDriverResponse(driverId);
          if (responded) {
            setDriverResponded(true);
            clearInterval(pollingRef.current);
            log("Driver responded to IVR — no SOS needed");
            return;
          }
          if (waited >= maxSeconds) {
            clearInterval(pollingRef.current);
            setSosSent(true);
            log("No driver response within window — sending SOS to admin");
            await sendSos(driverId, studentId, "No response to IVR after pickup in same location");
          }
        }, interval * 1000);
      })();
    }
  }, [minutesStayed, ivrInitiated, sosSent, driverResponded, pickupConfirmed, minutesBeforeIvr, responseWindowMinutes, driverId, studentId]);

  useEffect(() => () => {
    clearInterval(timerRef.current);
    clearInterval(pollingRef.current);
  }, []);

  return (
    <div className="p-6 rounded-2xl shadow-2xl bg-white max-w-2xl mx-auto border border-gray-200">
      <h3 className="text-2xl font-bold mb-4 text-gray-800">Driver Module — Pickup Monitoring</h3>
      <p className="text-sm mb-5 text-gray-600">Driver: <strong>{driverId || '—'}</strong> · Student: <strong>{studentId || '—'}</strong></p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-5">
        <div className="p-4 border rounded-xl bg-gray-50 text-center shadow-sm">
          <div className="text-xs text-gray-500">Minutes in Same Location</div>
          <div className="text-3xl font-mono text-indigo-700 font-bold">{minutesStayed}</div>
        </div>

        <div className={`p-4 border rounded-xl text-center shadow-sm ${ivrInitiated ? 'bg-green-100' : 'bg-gray-50'}`}>
          <div className="text-xs text-gray-500">IVR Initiated</div>
          <div className="text-lg font-semibold">{ivrInitiated ? '✅' : '—'}</div>
        </div>

        <div className={`p-4 border rounded-xl text-center shadow-sm ${driverResponded ? 'bg-blue-100' : 'bg-gray-50'}`}>
          <div className="text-xs text-gray-500">Driver Responded</div>
          <div className="text-lg font-semibold">{driverResponded ? '✅' : '—'}</div>
        </div>

        <div className={`p-4 border rounded-xl text-center shadow-sm ${sosSent ? 'bg-red-100' : 'bg-gray-50'}`}>
          <div className="text-xs text-gray-500">SOS Sent</div>
          <div className="text-lg font-semibold">{sosSent ? '🚨' : '—'}</div>
        </div>
      </div>

      <div className="flex gap-3 mb-5">
        <button
          className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-xl shadow-md transition"
          onClick={() => {
            setDriverResponded(true);
            setIvrInitiated(true);
            log('Simulated: driver responded (manual)');
            clearInterval(pollingRef.current);
          }}
        >
          Simulate Driver Response
        </button>

        <button
          className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl shadow-md transition"
          onClick={() => {
            setMinutesStayed(minutesBeforeIvr);
            log('Simulated: fast-forwarded to IVR threshold');
          }}
        >
          Fast-forward to IVR Threshold
        </button>
      </div>

      <div className="text-sm">
        <div className="font-semibold mb-2 text-gray-700">Log</div>
        <div className="h-48 overflow-auto bg-gray-100 p-3 rounded-lg border text-xs space-y-1">
          {statusLog.length === 0 ? (
            <div className="text-gray-400">No events yet</div>
          ) : (
            statusLog.map((s, i) => <div key={i} className="text-gray-700">{s}</div>)
          )}
        </div>
      </div>

      <div className="mt-4 text-xs text-gray-500">
        <strong>Integration Notes:</strong>
        <ul className="list-disc ml-4 mt-1 space-y-1">
          <li>IVR: server endpoint <code>/api/ivr-call</code> should trigger outbound call.</li>
          <li>Driver response: backend should expose <code>/api/driver-status?driverId=...</code>.</li>
          <li>SOS: server endpoint <code>/api/send-sos</code> should notify admins.</li>
        </ul>
      </div>
    </div>
  );
}