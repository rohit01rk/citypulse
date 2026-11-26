"""CityPulse API -- FastAPI backend (appendix code).

Serves the Gold-layer artefacts produced by ``pipeline/run_pipeline.py``
from ``data/processed/``. In the production architecture these same
endpoints are backed by ClickHouse (see ``clickhouse/schema.sql``);
the JSON-backed implementation keeps the deployed demo dependency-free
while exposing the identical response shapes.

Run:  uvicorn backend.main:app --reload --port 8000
"""
import json
from pathlib import Path
from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware

PROCESSED = Path(__file__).resolve().parent.parent / "data" / "processed"

def load(name, default):
    p = PROCESSED / name
    return json.loads(p.read_text()) if p.exists() else default

app = FastAPI(title="CityPulse API", version="1.0.0",
              description="Real-Time Smart City Analytics Platform for Delhi NCR")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

@app.get("/")
def root():
    return {"name": "CityPulse", "status": "ok", "docs": "/docs",
            "summary": load("run_summary.json", {})}

@app.get("/health")
def health():
    s = load("run_summary.json", {})
    return {"status": "healthy", "records": s.get("total_records", 0),
            "stations": s.get("stations", 0), "source": s.get("source")}

@app.get("/api/stations")
def stations(city: str | None = Query(default=None)):
    rows = load("gold_stations.json", [])
    return [r for r in rows if city is None or r["city"] == city]

@app.get("/api/cities")
def cities():
    s = load("run_summary.json", {})
    daily = load("gold_daily_city.json", [])
    return {"city_avg_aqi": s.get("city_avg_aqi", {}), "daily": daily}

@app.get("/api/trends")
def trends():
    return {"daily_ncr": load("gold_trends.json", []),
            "hourly_pattern": load("gold_hourly.json", []),
            "pollutants": load("gold_pollutants.json", {})}

@app.get("/api/alerts")
def alerts(level: str | None = Query(default=None)):
    rows = load("gold_alerts.json", [])
    return [r for r in rows if level is None or r["level"] == level]

@app.get("/api/pipeline")
def pipeline():
    s = load("run_summary.json", {})
    return {"summary": s, "quality": s.get("quality", {}),
            "stages": ["ingestion (CPCB/OpenWeather + generator fallback)",
                       "bronze (raw)", "silver (cleaned + AQI)", "gold (aggregates)",
                       "FastAPI serving", "Next.js UI"]}
