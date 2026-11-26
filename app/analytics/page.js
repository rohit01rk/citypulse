"use client";
import { useMemo, useState } from "react";
import { dailyCity, hourly, pollutants, CITIES, aqiColor, categoryOf } from "@/lib/data";
import { CityBarChart, HourlyChart } from "@/components/Charts";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
const tip = { contentStyle: { background: "#111a2e", border: "1px solid #1e2a44", borderRadius: 8, color: "#e2e8f0" } };
const POLS = ["pm25", "pm10", "no2", "so2", "co", "o3"];

export default function Analytics() {
  const [city, setCity] = useState("All");
  const [pol, setPol] = useState("pm25");
  const dates = useMemo(() => [...new Set(dailyCity.map((d) => d.date))], []);
  const [date, setDate] = useState(dates[dates.length - 1]);
  const cityDay = dailyCity.filter((d) => d.date === date && (city === "All" || d.city === city))
    .map((d) => ({ city: d.city, avg_aqi: d.avg_aqi, color: aqiColor(d.avg_aqi) }));
  const polCity = CITIES.filter((c) => city === "All" || c === city)
    .map((c) => ({ city: c, value: pollutants.by_city[c][pol] }));
  // hourly heatmap: AQI intensity by hour (from the gold hourly pattern)
  return (<div className="space-y-6">
    <h1 className="text-3xl font-extrabold">Analytics Explorer</h1>
    <div className="card flex flex-wrap gap-4 items-end">
      <label className="text-sm">City<br /><select value={city} onChange={(e) => setCity(e.target.value)} className="mt-1 bg-slate-900 border border-line rounded-lg px-3 py-2">
        <option>All</option>{CITIES.map((c) => <option key={c}>{c}</option>)}</select></label>
      <label className="text-sm">Date<br /><select value={date} onChange={(e) => setDate(e.target.value)} className="mt-1 bg-slate-900 border border-line rounded-lg px-3 py-2">
        {dates.map((d) => <option key={d}>{d}</option>)}</select></label>
      <label className="text-sm">Pollutant<br /><select value={pol} onChange={(e) => setPol(e.target.value)} className="mt-1 bg-slate-900 border border-line rounded-lg px-3 py-2">
        {POLS.map((p) => <option key={p} value={p}>{p.toUpperCase()}</option>)}</select></label>
    </div>
    <section className="grid lg:grid-cols-2 gap-4">
      <div className="card"><h2 className="font-bold mb-3">Average AQI on {date}{city !== "All" ? " — " + city : ""}</h2><CityBarChart data={cityDay} /></div>
      <div className="card"><h2 className="font-bold mb-3">{pol.toUpperCase()} average by city (full period)</h2>
        <ResponsiveContainer width="100%" height={280}><BarChart data={polCity}><CartesianGrid stroke="#1e2a44" /><XAxis dataKey="city" tick={{ fill: "#94a3b8", fontSize: 12 }} /><YAxis tick={{ fill: "#94a3b8" }} /><Tooltip {...tip} />
          <Bar dataKey="value" name={pol.toUpperCase()} radius={[6, 6, 0, 0]}>{polCity.map((d, i) => <Cell key={i} fill="#38bdf8" />)}</Bar></BarChart></ResponsiveContainer></div>
    </section>
    <section className="card"><h2 className="font-bold mb-1">Hourly Pattern — when is NCR air worst?</h2>
      <p className="text-xs text-slate-400 mb-3">Morning and evening traffic peaks are visible in both AQI and the traffic index.</p>
      <HourlyChart data={hourly} />
      <h3 className="font-semibold mt-5 mb-2 text-sm">Hourly AQI heat strip (average across the period)</h3>
      <div className="grid grid-cols-12 sm:grid-cols-24 gap-1" style={{ gridTemplateColumns: "repeat(24, minmax(0,1fr))" }}>
        {hourly.map((h) => (<div key={h.hour} title={h.hour + ":00 — avg AQI " + h.avg_aqi + " (" + categoryOf(h.avg_aqi) + ")"}
          className="rounded-md text-center py-2 text-[11px] font-bold text-slate-950" style={{ background: aqiColor(h.avg_aqi) }}>{h.hour}</div>))}
      </div>
      <div className="flex justify-between text-[11px] text-slate-400 mt-1"><span>00:00</span><span>hour of day (IST) → darker/redder = worse AQI</span><span>23:00</span></div>
    </section>
    <section className="card overflow-x-auto"><h2 className="font-bold mb-3">Daily City Table</h2>
      <table className="w-full text-sm"><thead><tr className="text-left text-slate-400 border-b border-line"><th className="py-2">Date</th><th>City</th><th>Avg AQI</th><th>Max AQI</th><th>Category</th><th>PM2.5</th><th>PM10</th></tr></thead>
      <tbody>{dailyCity.filter((d) => city === "All" || d.city === city).slice().reverse().map((d, i) => (
        <tr key={i} className="border-b border-slate-800/60"><td className="py-1.5">{d.date}</td><td>{d.city}</td>
          <td className="font-bold" style={{ color: aqiColor(d.avg_aqi) }}>{d.avg_aqi}</td><td>{d.max_aqi}</td><td>{d.aqi_category}</td><td>{d.avg_pm25}</td><td>{d.avg_pm10}</td></tr>))}
      </tbody></table></section>
  </div>);
}
