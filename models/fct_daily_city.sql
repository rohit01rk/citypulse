-- dbt gold model: daily AQI per city (mirrors gold_daily_city)
SELECT toDate(ts) AS date, city, avg(aqi) AS avg_aqi, max(aqi) AS max_aqi, avg(pm25) AS avg_pm25, avg(pm10) AS avg_pm10, count() AS records FROM {{ ref('stg_aqi') }} GROUP BY date, city ORDER BY date, city
