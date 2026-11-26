"use client";
import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import { aqiColor } from "@/lib/data";

export default function MapView({ stations }) {
  const ref = useRef(null);
  useEffect(() => {
    let map;
    (async () => {
      const L = (await import("leaflet")).default;
      if (!ref.current || ref.current._leaflet_id) return;
      map = L.map(ref.current).setView([28.55, 77.25], 10);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap contributors" }).addTo(map);
      stations.forEach((s) => {
        const icon = L.divIcon({ className: "", html: `<div style="background:${aqiColor(s.latest_aqi)};color:#0b1220;font-weight:800;font-size:11px;border:2px solid #0b1220;border-radius:9999px;width:38px;height:38px;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,.5)">${s.latest_aqi}</div>`, iconSize: [38, 38], iconAnchor: [19, 19] });
        L.marker([s.lat, s.lng], { icon }).addTo(map)
          .bindPopup(`<b>${s.name}</b><br/>${s.city}<br/>Latest AQI: <b>${s.latest_aqi}</b> (${s.latest_category})<br/>Period avg AQI: ${s.avg_aqi} · Max: ${s.max_aqi}<br/>PM2.5: ${s.latest_pm25} · PM10: ${s.latest_pm10} µg/m³<br/><small>${s.latest_timestamp.replace("T", " ").slice(0, 16)} IST</small>`);
      });
    })();
    return () => { if (map) map.remove(); };
  }, [stations]);
  return <div ref={ref} style={{ height: 560, width: "100%" }} />;
}
