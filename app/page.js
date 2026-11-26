import Link from "next/link";
import { summary, stations, trends, pollutants, alerts, aqiColor } from "@/lib/data";
import { TrendChart, CityBarChart, PollutantChart } from "@/components/Charts";

export default function Dashboard() {
  const worst = stations[0], best = stations[stations.length - 1];
  const cityData = Object.entries(summary.city_avg_aqi).map(([city, v]) => ({ city, avg_aqi: v, color: aqiColor(v) }));
  const polData = Object.entries(pollutants.overall).map(([k, v]) => ({ name: k.toUpperCase(), value: v }));
  const kpis = [
    ["NCR Average AQI", summary.ncr_avg_aqi, summary.worst_station ? "" : "", aqiColor(summary.ncr_avg_aqi)],
    ["Worst Station (latest)", worst.name, worst.latest_aqi, aqiColor(worst.latest_aqi)],
    ["Best Station (latest)", best.name, best.latest_aqi, aqiColor(best.latest_aqi)],
    ["Active Alerts", summary.active_alerts, "AQI > 200, last 48h", "#f43f5e"],
    ["Stations Live", summary.stations + " / " + summary.stations, summary.cities.join(", "), "#38bdf8"],
    ["Records Processed", summary.total_records.toLocaleString("en-IN"), summary.date_from.slice(0,10) + " → " + summary.date_to.slice(0,10), "#a78bfa"],
  ];
  return (<div className="space-y-6">
    <div>
      <h1 className="text-3xl font-extrabold">Command Dashboard</h1>
      <p className="text-slate-400 mt-1">Delhi NCR air quality at a glance — {summary.date_from.slice(0,10)} to {summary.date_to.slice(0,10)} · CPCB category bands · <Link className="text-emerald-400 underline" href="/map">open the live map →</Link></p>
    </div>
    <section className="grid grid-cols-2 lg:grid-cols-3 gap-4">
      {kpis.map(([label, value, sub, color]) => (
        <div key={label} className="card"><div className="kpi-label">{label}</div>
          <div className="text-3xl font-extrabold mt-2" style={{ color }}>{value}</div>
          <div className="text-xs text-slate-400 mt-1">{sub}</div></div>))}
    </section>
    <section className="grid lg:grid-cols-2 gap-4">
      <div className="card"><h2 className="font-bold mb-3">AQI Trend — last {summary.days} days</h2><TrendChart data={trends} /></div>
      <div className="card"><h2 className="font-bold mb-3">City Comparison — average AQI</h2><CityBarChart data={cityData} /></div>
    </section>
    <section className="grid lg:grid-cols-2 gap-4">
      <div className="card"><h2 className="font-bold mb-3">Pollutant Averages (µg/m³, CO in mg/m³)</h2><PollutantChart data={polData} /></div>
      <div className="card"><h2 className="font-bold mb-3">Latest Alerts</h2>
        <div className="space-y-2">{alerts.slice(0, 5).map((a) => (
          <div key={a.station_id} className="flex items-center gap-3 bg-slate-900/60 rounded-lg px-3 py-2">
            <span className="w-3 h-3 rounded-full shrink-0" style={{ background: aqiColor(a.aqi) }} />
            <div className="text-sm"><b>{a.station_name}</b> <span className="text-slate-400">· {a.city}</span>
              <div className="text-xs text-slate-400">AQI {a.aqi} — {a.category}</div></div>
            <span className={"ml-auto text-[11px] px-2 py-0.5 rounded-full " + (a.level === "critical" ? "bg-red-500/20 text-red-300" : "bg-orange-500/20 text-orange-300")}>{a.level}</span>
          </div>))}
          <Link href="/alerts" className="text-emerald-400 text-sm underline">View all {alerts.length} alerts →</Link>
        </div></div>
    </section>
    <section className="card"><h2 className="font-bold mb-3">Station Leaderboard — latest AQI</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
        {stations.map((s) => (<div key={s.station_id} className="flex items-center gap-3 bg-slate-900/60 rounded-lg px-3 py-2">
          <span className="font-extrabold text-lg w-12" style={{ color: aqiColor(s.latest_aqi) }}>{s.latest_aqi}</span>
          <div className="text-sm leading-tight"><b>{s.name}</b><div className="text-xs text-slate-400">{s.city} · avg {s.avg_aqi} · {s.latest_category}</div></div>
        </div>))}
      </div></section>
  </div>);
}
