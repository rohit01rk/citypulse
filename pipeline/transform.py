"""CityPulse transformation layer: Bronze -> Silver -> Gold.

This is the core data-engineering module of the project and is kept
deliberately dependency-free (pure Python + standard library) so the
whole pipeline runs anywhere and is unit-testable without a cluster.
In the production architecture the same logic maps 1:1 onto Spark /
dbt models (see ``models/``).

Bronze record schema (one hourly observation from one station):
    station_id, station_name, city, lat, lng, timestamp (ISO, IST),
    pm25, pm10, no2, so2, co, o3          (pollutant concentrations)
    temperature_c, humidity_pct, wind_speed_kmph, traffic_index, source

Silver adds: aqi (computed), aqi_category (CPCB band), dominant_pollutant.
Gold adds: daily city aggregates, station summaries, hourly patterns,
pollutant averages and threshold alerts.
"""

# ---------------------------------------------------------------- AQI maths
# CPCB breakpoints: (concentration_low, concentration_high, aqi_low, aqi_high)
PM25_BREAKPOINTS = [(0,30,0,50),(30,60,51,100),(60,90,101,200),
                    (90,120,201,300),(120,250,301,400),(250,500,401,500)]
PM10_BREAKPOINTS = [(0,50,0,50),(50,100,51,100),(100,200,101,200),
                    (200,300,201,300),(300,400,301,400),(400,500,401,500)]

def sub_index(concentration, breakpoints):
    """Linear interpolation of a pollutant concentration onto the AQI scale.

    CPCB formula:  Ip = [(Ihi - Ilo) / (BPhi - BPlo)] * (Cp - BPlo) + Ilo
    Concentrations above the last breakpoint are capped at AQI 500.
    """
    if concentration is None:
        return 0
    for clo, chi, ilo, ihi in breakpoints:
        if clo <= concentration <= chi:
            return round(((ihi - ilo) / (chi - clo)) * (concentration - clo) + ilo)
    return 500

def compute_aqi(pm25, pm10):
    """Overall AQI = the maximum of the PM2.5 and PM10 sub-indices."""
    return max(sub_index(pm25, PM25_BREAKPOINTS), sub_index(pm10, PM10_BREAKPOINTS))

def dominant_pollutant(pm25, pm10):
    """Whichever of PM2.5 / PM10 produced the higher sub-index."""
    return "PM2.5" if sub_index(pm25, PM25_BREAKPOINTS) >= sub_index(pm10, PM10_BREAKPOINTS) else "PM10"

# CPCB category bands: (upper bound inclusive, label)
CATEGORY_BANDS = [(50,"Good"),(100,"Satisfactory"),(200,"Moderate"),
                  (300,"Poor"),(400,"Very Poor"),(500,"Severe")]

def aqi_category(aqi):
    """Map a numeric AQI (0-500) to its official CPCB category label."""
    for upper, label in CATEGORY_BANDS:
        if aqi <= upper:
            return label
    return "Severe"

# ------------------------------------------------------------------- Silver
def to_silver(bronze_records):
    """Clean bronze records and enrich them with AQI fields.

    Cleaning rules: drop rows missing a station id or timestamp,
    de-duplicate on (station_id, timestamp) keeping the first row,
    clamp negative pollutant values to 0.
    """
    seen, silver = set(), []
    for r in bronze_records:
        if not r.get("station_id") or not r.get("timestamp"):
            continue
        key = (r["station_id"], r["timestamp"])
        if key in seen:
            continue
        seen.add(key)
        row = dict(r)
        for f in ("pm25","pm10","no2","so2","co","o3"):
            row[f] = max(0.0, float(row.get(f) or 0))
        row["aqi"] = compute_aqi(row["pm25"], row["pm10"])
        row["aqi_category"] = aqi_category(row["aqi"])
        row["dominant_pollutant"] = dominant_pollutant(row["pm25"], row["pm10"])
        silver.append(row)
    return silver

# --------------------------------------------------------------------- Gold
def _avg(rows, field):
    return round(sum(r[field] for r in rows) / len(rows), 1) if rows else 0

def gold_daily_city(silver):
    """One row per (date, city): mean/max AQI, category, pollutant means."""
    groups = {}
    for r in silver:
        groups.setdefault((r["timestamp"][:10], r["city"]), []).append(r)
    out = []
    for (date, city), rows in sorted(groups.items()):
        aqi = _avg(rows, "aqi")
        out.append({"date": date, "city": city, "avg_aqi": aqi,
                    "max_aqi": max(r["aqi"] for r in rows),
                    "aqi_category": aqi_category(round(aqi)),
                    "avg_pm25": _avg(rows, "pm25"), "avg_pm10": _avg(rows, "pm10"),
                    "records": len(rows)})
    return out

def gold_station_summary(silver):
    """One row per station: period mean AQI + latest reading (for map/KPIs)."""
    groups, latest = {}, {}
    for r in silver:
        groups.setdefault(r["station_id"], []).append(r)
        if r["station_id"] not in latest or r["timestamp"] > latest[r["station_id"]]["timestamp"]:
            latest[r["station_id"]] = r
    out = []
    for sid, rows in groups.items():
        last = latest[sid]
        out.append({"station_id": sid, "name": rows[0]["station_name"], "city": rows[0]["city"],
                    "lat": rows[0]["lat"], "lng": rows[0]["lng"],
                    "avg_aqi": _avg(rows, "aqi"), "max_aqi": max(r["aqi"] for r in rows),
                    "latest_aqi": last["aqi"], "latest_category": last["aqi_category"],
                    "latest_pm25": last["pm25"], "latest_pm10": last["pm10"],
                    "latest_timestamp": last["timestamp"], "records": len(rows)})
    return sorted(out, key=lambda s: -s["latest_aqi"])

def gold_hourly_pattern(silver):
    """Mean AQI by hour of day (0-23) across all stations -- diurnal curve."""
    groups = {}
    for r in silver:
        groups.setdefault(int(r["timestamp"][11:13]), []).append(r)
    return [{"hour": h, "avg_aqi": _avg(groups.get(h, []), "aqi"),
             "avg_pm25": _avg(groups.get(h, []), "pm25"),
             "avg_traffic": _avg(groups.get(h, []), "traffic_index")} for h in range(24)]

def gold_pollutant_averages(silver):
    """Mean concentration of every pollutant, overall and per city."""
    fields = ["pm25","pm10","no2","so2","co","o3"]
    overall = {f: _avg(silver, f) for f in fields}
    by_city = {}
    for city in sorted({r["city"] for r in silver}):
        rows = [r for r in silver if r["city"] == city]
        by_city[city] = {f: _avg(rows, f) for f in fields}
    return {"overall": overall, "by_city": by_city}

def gold_alerts(silver, severe=300, poor=200):
    """Threshold alerts from the most recent 48 hours of silver data.

    AQI > 300 -> 'Severe/Very Poor' health alert (one per station, at its
    worst reading); AQI 201-300 -> 'Poor' advisory. Older data is history,
    not an active alert, so it is excluded.
    """
    if not silver:
        return []
    latest_ts = max(r["timestamp"] for r in silver)
    cutoff = latest_ts[:10]  # last two calendar days, string-safe in ISO
    recent = [r for r in silver if r["timestamp"][:10] >= cutoff]
    worst = {}
    for r in recent:
        if r["aqi"] > poor and (r["station_id"] not in worst or r["aqi"] > worst[r["station_id"]]["aqi"]):
            worst[r["station_id"]] = r
    alerts = []
    for r in sorted(worst.values(), key=lambda x: -x["aqi"]):
        level = "critical" if r["aqi"] > severe else "warning"
        alerts.append({"station_id": r["station_id"], "station_name": r["station_name"],
                       "city": r["city"], "aqi": r["aqi"], "category": r["aqi_category"],
                       "level": level, "timestamp": r["timestamp"],
                       "message": f"AQI {r['aqi']} ({r['aqi_category']}) at {r['station_name']}, {r['city']} -- "
                                  + ("avoid outdoor exertion; wear an N95 mask outdoors."
                                     if level == "critical" else
                                     "sensitive groups should reduce prolonged outdoor exertion.")})
    return alerts

def gold_trends(silver):
    """Daily NCR-wide mean AQI series (for the dashboard trend chart)."""
    groups = {}
    for r in silver:
        groups.setdefault(r["timestamp"][:10], []).append(r)
    return [{"date": d, "avg_aqi": _avg(rows, "aqi"), "max_aqi": max(r["aqi"] for r in rows),
             "avg_pm25": _avg(rows, "pm25")} for d, rows in sorted(groups.items())]
