-- CityPulse ClickHouse schema (production warehouse for the Gold layer)
CREATE DATABASE IF NOT EXISTS citypulse;
CREATE TABLE IF NOT EXISTS citypulse.silver_aqi (
    station_id String, station_name String, city String,
    lat Float64, lng Float64, ts DateTime('Asia/Kolkata'),
    pm25 Float64, pm10 Float64, no2 Float64, so2 Float64, co Float64, o3 Float64,
    aqi UInt16, aqi_category String, dominant_pollutant String,
    temperature_c Float64, humidity_pct Float64, wind_speed_kmph Float64, traffic_index Float64
) ENGINE = MergeTree PARTITION BY toYYYYMM(ts) ORDER BY (city, station_id, ts);
CREATE TABLE IF NOT EXISTS citypulse.gold_daily_city (
    date Date, city String, avg_aqi Float64, max_aqi UInt16, aqi_category String,
    avg_pm25 Float64, avg_pm10 Float64, records UInt32
) ENGINE = MergeTree ORDER BY (date, city);
CREATE TABLE IF NOT EXISTS citypulse.gold_alerts (
    station_id String, station_name String, city String, aqi UInt16,
    category String, level String, ts DateTime('Asia/Kolkata'), message String
) ENGINE = MergeTree ORDER BY (ts, station_id);
