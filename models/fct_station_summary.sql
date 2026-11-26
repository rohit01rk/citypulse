-- dbt gold model: per-station summary (mirrors gold_station_summary)
SELECT station_id, any(station_name) AS name, any(city) AS city, avg(aqi) AS avg_aqi, max(aqi) AS max_aqi, argMax(aqi, ts) AS latest_aqi FROM {{ ref('stg_aqi') }} GROUP BY station_id ORDER BY latest_aqi DESC
