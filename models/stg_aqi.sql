-- dbt staging model: bronze -> silver (mirrors pipeline/transform.py to_silver)
SELECT station_id, station_name, city, lat, lng, timestamp AS ts, pm25, pm10, no2, so2, co, o3, temperature_c, humidity_pct, wind_speed_kmph, traffic_index FROM {{ source('citypulse','bronze_raw') }} QUALIFY row_number() OVER (PARTITION BY station_id, timestamp ORDER BY timestamp) = 1
