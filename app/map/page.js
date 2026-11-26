"use client";
import dynamic from "next/dynamic";
import { stations, CATEGORY_COLORS } from "@/lib/data";
const MapView = dynamic(() => import("@/components/MapView"), { ssr: false });
export default function MapPage() {
  return (<div className="space-y-4">
    <h1 className="text-3xl font-extrabold">Live Map — Delhi NCR</h1>
    <p className="text-slate-400">{stations.length} monitoring stations, colour-coded by latest AQI (CPCB bands). Click a marker for station details.</p>
    <div className="flex flex-wrap gap-2">{Object.entries(CATEGORY_COLORS).map(([k, v]) => (
      <span key={k} className="text-xs px-2.5 py-1 rounded-full font-semibold text-slate-950" style={{ background: v === "#ffff00" ? "#eab308" : v }}>{k}</span>))}</div>
    <MapView stations={stations} />
  </div>);
}
