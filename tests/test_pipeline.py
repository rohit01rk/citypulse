"""Unit tests for the CityPulse transformation layer."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from ingestion.stations import STATIONS, CITIES
from ingestion.generator import generate
from pipeline import transform as T

def test_aqi_category_bands():
    assert T.aqi_category(0) == "Good"
    assert T.aqi_category(50) == "Good"
    assert T.aqi_category(51) == "Satisfactory"
    assert T.aqi_category(100) == "Satisfactory"
    assert T.aqi_category(101) == "Moderate"
    assert T.aqi_category(200) == "Moderate"
    assert T.aqi_category(201) == "Poor"
    assert T.aqi_category(300) == "Poor"
    assert T.aqi_category(301) == "Very Poor"
    assert T.aqi_category(400) == "Very Poor"
    assert T.aqi_category(401) == "Severe"
    assert T.aqi_category(500) == "Severe"

def test_sub_index_endpoints():
    assert T.sub_index(0, T.PM25_BREAKPOINTS) == 0
    assert T.sub_index(30, T.PM25_BREAKPOINTS) == 50
    assert T.sub_index(60, T.PM25_BREAKPOINTS) == 100
    assert T.sub_index(9999, T.PM25_BREAKPOINTS) == 500

def test_compute_aqi_takes_max():
    assert T.compute_aqi(30, 10) == 50
    assert T.compute_aqi(10, 200) == 200

def test_stations_at_least_20_and_all_cities():
    assert len(STATIONS) >= 20
    assert set(CITIES) == {"Delhi", "Gurugram", "Noida", "Ghaziabad", "Faridabad"}
    assert all(s["lat"] and s["lng"] for s in STATIONS)

def test_generator_deterministic_and_sized():
    a, b = generate(days=2, seed=7), generate(days=2, seed=7)
    assert a == b
    assert len(a) == len(STATIONS) * 48

def test_silver_dedupes_and_enriches():
    rows = generate(days=1, seed=3)
    silver = T.to_silver(rows + rows[:5])
    assert len(silver) == len(rows)
    assert all("aqi" in r and "aqi_category" in r for r in silver)
    assert all(0 <= r["aqi"] <= 500 for r in silver)

def test_gold_daily_city_aggregation():
    silver = T.to_silver(generate(days=2, seed=5))
    daily = T.gold_daily_city(silver)
    assert len(daily) == 2 * 5  # 2 days x 5 cities
    assert all(0 <= d["avg_aqi"] <= 500 for d in daily)

def test_gold_station_summary_and_alerts():
    silver = T.to_silver(generate(days=3, seed=9))
    stations = T.gold_station_summary(silver)
    assert len(stations) == len(STATIONS)
    alerts = T.gold_alerts(silver)
    assert all(a["aqi"] > 200 for a in alerts)

def test_hourly_pattern_has_24_hours():
    silver = T.to_silver(generate(days=1, seed=11))
    hourly = T.gold_hourly_pattern(silver)
    assert [h["hour"] for h in hourly] == list(range(24))
