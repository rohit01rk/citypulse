import { alerts, aqiColor } from "@/lib/data";
export default function Alerts() {
  const critical = alerts.filter((a) => a.level === "critical");
  const warning = alerts.filter((a) => a.level === "warning");
  const Card = ({ a }) => (
    <div className="card" style={{ borderLeft: "6px solid " + aqiColor(a.aqi) }}>
      <div className="flex items-start gap-3">
        <div><div className="font-bold">{a.station_name}</div><div className="text-xs text-slate-400">{a.city} · {a.timestamp.replace("T", " ").slice(0, 16)} IST</div></div>
        <div className="ml-auto text-right"><div className="text-2xl font-extrabold" style={{ color: aqiColor(a.aqi) }}>{a.aqi}</div>
          <div className="text-[11px] text-slate-400">{a.category}</div></div>
      </div>
      <p className="text-sm text-slate-300 mt-2">{a.message}</p>
      <span className={"inline-block mt-2 text-[11px] px-2 py-0.5 rounded-full " + (a.level === "critical" ? "bg-red-500/20 text-red-300" : "bg-orange-500/20 text-orange-300")}>{a.level.toUpperCase()}</span>
    </div>);
  return (<div className="space-y-6">
    <div><h1 className="text-3xl font-extrabold">Alerts Centre</h1>
      <p className="text-slate-400 mt-1">Generated automatically by the pipeline from the last 48 hours of data: one alert per station at its worst reading. Critical = AQI &gt; 300, Warning = AQI 201–300.</p></div>
    <section><h2 className="font-bold text-red-300 mb-3">Critical — Very Poor / Severe ({critical.length})</h2>
      <div className="grid md:grid-cols-2 gap-4">{critical.map((a) => <Card key={a.station_id} a={a} />)}</div></section>
    <section><h2 className="font-bold text-orange-300 mb-3">Warning — Poor ({warning.length})</h2>
      <div className="grid md:grid-cols-2 gap-4">{warning.map((a) => <Card key={a.station_id} a={a} />)}</div></section>
  </div>);
}
