import { alerts, summary, CATEGORY_COLORS, aqiColor } from "@/lib/data";

// Alert Rules & Alerts (admin) — the CPCB bands and the threshold rules
// exactly as implemented in pipeline/transform.py gold_alerts(), plus the
// current alert summary from the verified run.
const BANDS = [
  ["Good", "0–50", "No alert — air quality is satisfactory with minimal health risk."],
  ["Satisfactory", "51–100", "No alert — minor breathing discomfort for sensitive people."],
  ["Moderate", "101–200", "No alert — discomfort for people with lung/heart disease."],
  ["Poor", "201–300", "WARNING alert — one per station at its worst reading in the last 48 h."],
  ["Very Poor", "301–400", "CRITICAL alert — one per station at its worst reading in the last 48 h."],
  ["Severe", "401–500", "CRITICAL alert — one per station at its worst reading in the last 48 h."],
];
export default function AdminAlerts() {
  const critical = alerts.filter((a) => a.level === "critical");
  const warning = alerts.filter((a) => a.level === "warning");
  return (<div className="space-y-6">
    <div><h1 className="text-3xl font-extrabold">Alert Rules &amp; Alerts</h1>
      <p className="text-slate-400 mt-1">How CityPulse decides who gets alerted — implemented in <code className="text-amber-300">pipeline/transform.py · gold_alerts()</code> and applied to the silver layer on every run.</p></div>
    <section className="grid grid-cols-3 gap-4">
      {[["Active Alerts", summary.active_alerts, "#f43f5e"], ["Critical (AQI > 300)", critical.length, "#ef4444"], ["Warning (AQI 201–300)", warning.length, "#fb923c"]].map(([label, v, color]) => (
        <div key={label} className="card"><div className="kpi-label">{label}</div>
          <div className="text-3xl font-extrabold mt-2" style={{ color }}>{v}</div></div>))}
    </section>
    <section className="card"><h2 className="font-bold mb-3">The rules, as implemented</h2>
      <ul className="text-sm text-slate-300 space-y-2 list-disc pl-5">
        <li>The alert engine scans the <b>most recent 48 hours</b> of silver (cleaned) data on every pipeline run.</li>
        <li>It emits <b>one alert per station</b>, at that station&apos;s <b>worst (maximum) AQI reading</b> in the window — so a station never floods the centre with duplicates.</li>
        <li><b>AQI &gt; 300 → critical</b> (Very Poor / Severe): health advisory to avoid outdoor exertion and wear an N95 mask outdoors.</li>
        <li><b>AQI 201–300 → warning</b> (Poor). <b>AQI ≤ 200 → no alert.</b></li>
        <li>Alert category and colour always follow the official CPCB bands below — the same bands used by the map, charts and client Alerts Centre.</li>
      </ul></section>
    <section className="card overflow-x-auto"><h2 className="font-bold mb-3">CPCB AQI category bands &amp; alert thresholds</h2>
      <table className="w-full text-sm min-w-[560px]">
        <thead><tr className="text-left text-slate-400 border-b border-line"><th className="py-2 pr-3">Category</th><th className="py-2 pr-3">AQI range</th><th className="py-2">Alert behaviour</th></tr></thead>
        <tbody>{BANDS.map(([cat, range, note]) => (
          <tr key={cat} className="border-b border-line/50">
            <td className="py-2 pr-3 font-semibold"><span className="inline-block w-3 h-3 rounded-full mr-2" style={{ background: CATEGORY_COLORS[cat] }} />{cat}</td>
            <td className="py-2 pr-3">{range}</td><td className="py-2 text-slate-300">{note}</td></tr>))}
        </tbody></table></section>
    <section className="card"><h2 className="font-bold mb-3">Current alerts ({alerts.length})</h2>
      <div className="space-y-2">{alerts.map((a) => (
        <div key={a.station_id} className="flex items-center gap-3 bg-slate-900/60 rounded-lg px-3 py-2">
          <span className="w-3 h-3 rounded-full shrink-0" style={{ background: aqiColor(a.aqi) }} />
          <div className="text-sm"><b>{a.station_name}</b> <span className="text-slate-400">· {a.city} · {a.timestamp.replace("T", " ").slice(0, 16)} IST</span>
            <div className="text-xs text-slate-400">AQI {a.aqi} — {a.category}</div></div>
          <span className={"ml-auto text-[11px] px-2 py-0.5 rounded-full " + (a.level === "critical" ? "bg-red-500/20 text-red-300" : "bg-orange-500/20 text-orange-300")}>{a.level}</span>
        </div>))}
      </div></section>
  </div>);
}
