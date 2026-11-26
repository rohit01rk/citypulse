"use client";
import { useMemo, useState } from "react";
import { stations, CITIES, aqiColor } from "@/lib/data";

// Station Management — searchable / filterable table of all monitoring
// stations from the gold station summaries (lib/citypulse-data.json).
export default function AdminStations() {
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("All");
  const rows = useMemo(() => stations.filter((s) =>
    (city === "All" || s.city === city) &&
    s.name.toLowerCase().includes(query.trim().toLowerCase())), [query, city]);
  return (<div className="space-y-5">
    <div><h1 className="text-3xl font-extrabold">Station Management</h1>
      <p className="text-slate-400 mt-1">All {stations.length} CPCB / state-board monitoring stations in the platform, from the gold station summaries of the verified run.</p></div>
    <div className="flex flex-wrap gap-3">
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search station name…"
        className="flex-1 min-w-[200px] bg-slate-900/70 border border-line rounded-lg px-3 py-2 text-sm outline-none focus:border-amber-400" />
      <select value={city} onChange={(e) => setCity(e.target.value)}
        className="bg-slate-900/70 border border-line rounded-lg px-3 py-2 text-sm outline-none focus:border-amber-400">
        <option>All</option>{CITIES.map((c) => <option key={c}>{c}</option>)}
      </select>
    </div>
    <p className="text-sm text-slate-400">Showing <b className="text-slate-200">{rows.length}</b> of {stations.length} stations</p>
    <div className="card overflow-x-auto p-0">
      <table className="w-full text-sm min-w-[640px]">
        <thead><tr className="text-left text-slate-400 border-b border-line">
          <th className="px-4 py-3">Station</th><th className="px-4 py-3">City</th>
          <th className="px-4 py-3">Latest AQI</th><th className="px-4 py-3">Avg AQI</th>
          <th className="px-4 py-3">Category (latest)</th><th className="px-4 py-3">Status</th></tr></thead>
        <tbody>{rows.map((s) => (
          <tr key={s.station_id} className="border-b border-line/50 hover:bg-slate-900/40">
            <td className="px-4 py-2.5 font-semibold">{s.name}<span className="block text-[11px] text-slate-500 font-normal">{s.station_id} · {s.records} records</span></td>
            <td className="px-4 py-2.5">{s.city}</td>
            <td className="px-4 py-2.5 font-extrabold" style={{ color: aqiColor(s.latest_aqi) }}>{s.latest_aqi}</td>
            <td className="px-4 py-2.5">{s.avg_aqi}</td>
            <td className="px-4 py-2.5"><span className="text-[11px] px-2 py-0.5 rounded-full font-semibold" style={{ background: aqiColor(s.latest_aqi) + "33", color: aqiColor(s.latest_aqi) }}>{s.latest_category}</span></td>
            <td className="px-4 py-2.5 text-emerald-300 text-xs font-semibold">● REPORTING</td></tr>))}
          {rows.length === 0 && (<tr><td colSpan={6} className="px-4 py-6 text-center text-slate-400">No stations match this search / filter.</td></tr>)}
        </tbody></table>
    </div>
  </div>);
}
