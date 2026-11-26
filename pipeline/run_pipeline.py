"""CityPulse pipeline runner: Bronze -> Silver -> Gold.

Usage:  python3 -m pipeline.run_pipeline [--days 14] [--seed 42]
Reads live APIs when keys are present, otherwise uses the seeded
generator; writes CSV + JSON artefacts to data/processed/ and a copy
of the web-ready gold JSON to lib/ for the Next.js app, plus a
run_summary.json whose numbers are quoted verbatim in the README.
"""
import argparse, csv, json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from ingestion.generator import generate
from ingestion.api_clients import CPCBClient
from pipeline import transform as T

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "processed"

def write_csv(name, rows):
    if not rows: return
    with open(OUT / name, "w", newline="") as f:
        wtr = csv.DictWriter(f, fieldnames=list(rows[0].keys())); wtr.writeheader(); wtr.writerows(rows)

def write_json(name, obj):
    (OUT / name).write_text(json.dumps(obj, indent=1))

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--days", type=int, default=14)
    ap.add_argument("--seed", type=int, default=42); args = ap.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)

    live = CPCBClient().fetch_live()
    bronze = live if live else generate(days=args.days, seed=args.seed)
    write_csv("bronze_raw.csv", bronze); write_json("bronze_raw.json", bronze)

    silver = T.to_silver(bronze)
    write_csv("silver_clean.csv", silver)

    daily_city = T.gold_daily_city(silver)
    stations = T.gold_station_summary(silver)
    hourly = T.gold_hourly_pattern(silver)
    pollutants = T.gold_pollutant_averages(silver)
    alerts = T.gold_alerts(silver)
    trends = T.gold_trends(silver)
    write_csv("gold_daily_city.csv", daily_city)
    write_json("gold_daily_city.json", daily_city)
    write_json("gold_stations.json", stations)
    write_json("gold_hourly.json", hourly)
    write_json("gold_pollutants.json", pollutants)
    write_json("gold_alerts.json", alerts)
    write_json("gold_trends.json", trends)

    cities = sorted({r["city"] for r in silver})
    city_avg = {c: round(sum(r["aqi"] for r in silver if r["city"] == c) /
                         max(1, sum(1 for r in silver if r["city"] == c)), 1) for c in cities}
    quality = {
        "bronze_records": len(bronze), "silver_records": len(silver),
        "duplicates_or_invalid_dropped": len(bronze) - len(silver),
        "null_aqi": sum(1 for r in silver if r["aqi"] is None),
        "stations_reporting": len({r["station_id"] for r in silver}),
        "cities_covered": len(cities),
        "category_distribution": {c: sum(1 for r in silver if r["aqi_category"] == c)
                                  for c in ["Good","Satisfactory","Moderate","Poor","Very Poor","Severe"]},
    }
    summary = {
        "total_records": len(silver), "bronze_records": len(bronze),
        "stations": len({r["station_id"] for r in silver}), "cities": cities,
        "date_from": min(r["timestamp"] for r in silver), "date_to": max(r["timestamp"] for r in silver),
        "days": args.days, "ncr_avg_aqi": round(sum(r["aqi"] for r in silver) / len(silver), 1),
        "city_avg_aqi": city_avg,
        "worst_station": max(stations, key=lambda s: s["avg_aqi"])["name"],
        "best_station": min(stations, key=lambda s: s["avg_aqi"])["name"],
        "active_alerts": len(alerts),
        "quality": quality, "source": bronze[0].get("source", "live") if bronze else "none",
    }
    write_json("run_summary.json", summary)
    web = {"summary": summary, "stations": stations, "dailyCity": daily_city,
           "hourly": hourly, "pollutants": pollutants, "alerts": alerts, "trends": trends}
    (ROOT / "lib" / "citypulse-data.json").write_text(json.dumps(web))
    print(json.dumps(summary, indent=1))

if __name__ == "__main__":
    main()
