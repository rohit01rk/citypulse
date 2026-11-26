"""Realistic offline AQI data generator (fallback data source).

Generates hourly records per station. Each station has a base PM2.5
profile; the series adds (a) a diurnal pattern -- morning (07-10) and
evening (18-22) traffic peaks, night-time inversion build-up,
(b) a slow multi-day weather wave, and (c) seeded random noise, so
every run with the same seed reproduces exactly the same dataset.
Weather fields move with the same wave (still, humid days pollute more).
"""
import math, random
from datetime import datetime, timedelta, timezone
from ingestion.stations import STATIONS

IST = timezone(timedelta(hours=5, minutes=30))

def generate(days=14, seed=42, end=None):
    """Yield bronze-schema records for ``days`` days ending at ``end``."""
    end = end or datetime(2026, 11, 26, 23, tzinfo=IST)
    start = end - timedelta(days=days - 1, hours=end.hour)
    records = []
    for st in STATIONS:
        rng = random.Random(seed + hash(st["station_id"]) % 10000)
        phase = rng.uniform(0, 6.28)
        for h in range(days * 24):
            ts = start + timedelta(hours=h)
            hour = ts.hour
            diurnal = 1.0 + 0.28 * math.exp(-((hour - 8.5) ** 2) / 8) \
                      + 0.34 * math.exp(-((hour - 20) ** 2) / 10) \
                      - 0.22 * math.exp(-((hour - 14) ** 2) / 6)
            wave = 1.0 + 0.30 * math.sin(h / 55.0 + phase) + 0.12 * math.sin(h / 23.0 + phase)
            noise = rng.uniform(0.82, 1.22)
            pm25 = max(12.0, st["base_pm25"] * diurnal * wave * noise)
            pm10 = pm25 * rng.uniform(1.55, 1.95)
            records.append({
                "station_id": st["station_id"], "station_name": st["name"],
                "city": st["city"], "lat": st["lat"], "lng": st["lng"],
                "timestamp": ts.isoformat(),
                "pm25": round(pm25, 1), "pm10": round(pm10, 1),
                "no2": round(rng.uniform(18, 78) * (pm25 / 95), 1),
                "so2": round(rng.uniform(4, 26), 1),
                "co": round(rng.uniform(0.4, 2.6) * (pm25 / 95), 2),
                "o3": round(max(4.0, rng.uniform(12, 62) - pm25 * 0.08), 1),
                "temperature_c": round(19 + 7 * math.sin((hour - 9) / 24 * 6.28) + rng.uniform(-1.5, 1.5), 1),
                "humidity_pct": round(min(96, max(22, 68 - 18 * math.sin((hour - 9) / 24 * 6.28) + rng.uniform(-6, 6))), 1),
                "wind_speed_kmph": round(max(1.0, 9 - pm25 / 45 + rng.uniform(-2, 3)), 1),
                "traffic_index": round(min(100, max(5, 42 + 34 * math.sin((hour - 8) / 24 * 6.28) + rng.uniform(-9, 9))), 1),
                "source": "generator-fallback",
            })
    records.sort(key=lambda r: (r["timestamp"], r["station_id"]))
    return records
