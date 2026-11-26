import Link from "next/link";
import { summary, alerts, aqiColor } from "@/lib/data";

// Admin Dashboard — operator overview of the whole CityPulse system,
// using only the real numbers from the verified pipeline run.
export default function AdminDashboard() {
  const q = summary.quality;
  const critical = alerts.filter((a) => a.level === "critical").length;
  const warning = alerts.filter((a) => a.level === "warning").length;
  const kpis = [
    ["Records Processed", summary.total_records.toLocaleString("en-IN"), "bronze = silver, " + q.duplicates_or_invalid_dropped + " dropped", "#a78bfa"],
    ["Stations Reporting", q.stations_reporting + " / " + summary.stations, summary.cities.join(", "), "#38bdf8"],
    ["Cities Covered", q.cities_covered, "Delhi NCR", "#38bdf8"],
    ["NCR Average AQI", summary.ncr_avg_aqi, "period average — Poor band", aqiColor(summary.ncr_avg_aqi)],
    ["Active Alerts", summary.active_alerts, critical + " critical · " + warning + " warning", "#f43f5e"],
    ["Null AQI Rows", q.null_aqi, "data-quality gate: AQI always 0–500", "#34d399"],
  ];
  const sections = [
    ["/admin/stations", "Station Management", "Search and filter all " + summary.stations + " monitoring stations, latest and average AQI, category and reporting status."],
    ["/admin/pipeline", "Pipeline Monitor", "Ingestion → Bronze → Silver → Gold stages, run summary and data-quality distribution from the actual pipeline run."],
    ["/admin/alerts", "Alert Rules", "CPCB category bands, the threshold rules implemented in the pipeline, and the current alert summary."],
    ["/", "Client Dashboard", "What the public sees: command dashboard, live map, analytics explorer and alerts centre — no login required."],
  ];
  return (<div className="space-y-6">
    <div><h1 className="text-3xl font-extrabold">Admin Dashboard</h1>
      <p className="text-slate-400 mt-1">Operator overview — system health and data pipeline status for Delhi NCR.
        Data window {summary.date_from.slice(0, 10)} → {summary.date_to.slice(0, 10)} ({summary.days} days, hourly) ·
        data through {summary.date_to.replace("T", " ").slice(0, 16)} IST · source: {summary.source}.</p></div>
    <section className="grid grid-cols-2 lg:grid-cols-3 gap-4">
      {kpis.map(([label, value, sub, color]) => (
        <div key={label} className="card"><div className="kpi-label">{label}</div>
          <div className="text-3xl font-extrabold mt-2" style={{ color }}>{value}</div>
          <div className="text-xs text-slate-400 mt-1">{sub}</div></div>))}
    </section>
    <section className="grid md:grid-cols-2 gap-4">
      {sections.map(([href, title, desc]) => (
        <Link key={href + title} href={href} className="card block hover:border-amber-400/50">
          <h2 className="font-bold text-amber-300">{title} →</h2>
          <p className="text-sm text-slate-300 mt-2">{desc}</p></Link>))}
    </section>
    <section className="card"><h2 className="font-bold mb-3">City Averages (period)</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 text-sm">
        {Object.entries(summary.city_avg_aqi).map(([city, v]) => (
          <div key={city} className="bg-slate-900/60 rounded-lg px-3 py-2"><div className="kpi-label">{city}</div>
            <div className="font-extrabold text-xl mt-1" style={{ color: aqiColor(v) }}>{v}</div></div>))}
      </div>
      <p className="text-xs text-slate-400 mt-3">Worst station (period avg): {summary.worst_station} · Best station (period avg): {summary.best_station}. Full run details are on the Pipeline Monitor.</p></section>
  </div>);
}
