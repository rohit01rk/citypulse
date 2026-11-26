import { summary } from "@/lib/data";
export default function Pipeline() {
  const q = summary.quality;
  const stages = [
    ["1 · Ingestion", "CPCB / data.gov.in + OpenWeather API clients (ingestion/api_clients.py). Without API keys the pipeline falls back to the seeded generator (ingestion/generator.py) — same bronze schema either way.", summary.bronze_records + " bronze records"],
    ["2 · Bronze (raw)", "Hourly records exactly as received, saved to data/processed/bronze_raw.csv/json.", summary.bronze_records + " records"],
    ["3 · Silver (cleaned)", "De-duplication on (station, timestamp), invalid-row drops, CPCB AQI computation + category + dominant pollutant (pipeline/transform.py).", q.silver_records + " records"],
    ["4 · Gold (aggregates)", "Daily city AQI, station summaries, hourly patterns, pollutant averages, threshold alerts — the tables the API and UI consume.", summary.active_alerts + " active alerts generated"],
    ["5 · Serving", "FastAPI (backend/main.py): /, /health, /api/stations, /api/cities, /api/trends, /api/alerts, /api/pipeline. Production warehouse: ClickHouse (clickhouse/schema.sql), models in models/ (dbt-style).", "7 endpoints"],
    ["6 · Orchestration & Streaming", "Airflow DAG (airflow/dags/citypulse_dag.py, hourly) + Kafka producer/consumer (kafka/) in docker-compose.yml with Kafka, ClickHouse and Airflow services.", "hourly DAG"],
  ];
  return (<div className="space-y-6">
    <div><h1 className="text-3xl font-extrabold">Pipeline Monitor</h1>
      <p className="text-slate-400 mt-1">The data-engineering backend, made visible. All numbers below are from the real pipeline run that produced this site's data.</p></div>
    <section className="grid md:grid-cols-2 gap-4">
      {stages.map(([t, d, m]) => (<div key={t} className="card"><div className="flex justify-between gap-2"><h2 className="font-bold">{t}</h2><span className="text-emerald-300 text-xs font-semibold whitespace-nowrap">● {m}</span></div><p className="text-sm text-slate-300 mt-2">{d}</p></div>))}
    </section>
    <section className="card"><h2 className="font-bold mb-3">Run Summary</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
        {[["Total records", summary.total_records.toLocaleString("en-IN")], ["Stations reporting", q.stations_reporting], ["Cities covered", q.cities_covered],
          ["Date range", summary.date_from.slice(0,10) + " → " + summary.date_to.slice(0,10)], ["NCR avg AQI", summary.ncr_avg_aqi],
          ["Data source", summary.source], ["Duplicates / invalid dropped", q.duplicates_or_invalid_dropped], ["Null AQI rows", q.null_aqi]
        ].map(([k, v]) => (<div key={k} className="bg-slate-900/60 rounded-lg px-3 py-2"><div className="kpi-label">{k}</div><div className="font-bold mt-1">{v}</div></div>))}
      </div></section>
    <section className="card"><h2 className="font-bold mb-3">Data Quality — AQI category distribution (silver layer)</h2>
      <div className="space-y-2">{Object.entries(q.category_distribution).map(([k, v]) => (
        <div key={k} className="flex items-center gap-3 text-sm"><span className="w-28">{k}</span>
          <div className="flex-1 bg-slate-800 rounded-full h-4 overflow-hidden"><div className="h-4 bg-emerald-500" style={{ width: (100 * v / q.silver_records) + "%" }} /></div>
          <span className="w-16 text-right font-semibold">{v.toLocaleString("en-IN")}</span></div>))}
      </div>
      <p className="text-xs text-slate-400 mt-3">Quality gates enforced in tests: AQI always within 0–500, categories match CPCB bands, no duplicate (station, timestamp) rows, all {q.stations_reporting} stations reporting.</p></section>
  </div>);
}
