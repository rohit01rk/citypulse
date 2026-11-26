# CityPulse — Viva Notes (for Major Project report & PPT)

**Student:** Rohit Kumar (230160203093), BTech CSE Final Year, GD Goenka University
**Guide:** Prakhar Mishra, Assistant Professor
**Project:** CityPulse — Real-Time Smart City Analytics Platform for Delhi NCR (AQI, weather, traffic)

## Key facts (all from the real run — quote exactly)
- Pipeline run: `python3 -m pipeline.run_pipeline --days 14` (seed 42)
- **8,064 records** (bronze = silver; 0 duplicates/invalid dropped, 0 null AQI)
- **24 stations, 5 cities** (Delhi 10, Gurugram 4, Noida 4, Ghaziabad 3, Faridabad 3)
- Date range: **2026-11-13 → 2026-11-26** (14 days, hourly)
- **NCR average AQI: 235.8** (Poor). City averages: Ghaziabad 269.0, Delhi 234.6, Gurugram 234.3, Faridabad 229.4, Noida 220.1
- Worst station (period avg): **Loni, Ghaziabad** · Best: **Lodhi Road (IMD), Delhi**
- **24 active alerts** generated (last 48 h, AQI > 200)
- Category distribution: Satisfactory 346, Moderate 2,534, Poor 2,537, Very Poor 2,619, Severe 28, Good 0
- Tests: **9 pytest tests, all passing** · Next.js build: **passes, 10 routes** — client: /, /map, /analytics, /alerts, /pipeline · admin: /admin, /admin/login, /admin/stations, /admin/pipeline, /admin/alerts
- Appendix code for the report: **`pipeline/transform.py`** (transformation logic) and **`backend/main.py`** (FastAPI) — both well commented for this purpose.

## Likely viva Q&A
**Q1. What is AQI and how do you calculate it?**
A composite index (0–500) of air pollutants. For each pollutant, its concentration is mapped onto the AQI scale by linear interpolation between CPCB breakpoints: Ip = [(Ihi−Ilo)/(BPhi−BPlo)]×(Cp−BPlo)+Ilo. Overall AQI = the maximum sub-index (here PM2.5 vs PM10); that pollutant is the "dominant pollutant". Implemented in `sub_index()` / `compute_aqi()` in pipeline/transform.py.

**Q2. What are the CPCB categories?**
Good 0–50, Satisfactory 51–100, Moderate 101–200, Poor 201–300, Very Poor 301–400, Severe 401–500 — each with an official colour (green → maroon), used consistently in the map, charts and alerts.

**Q3. Why Bronze/Silver/Gold (medallion architecture)?**
Bronze = raw, immutable, replayable. Silver = cleaned, de-duplicated, enriched (AQI, category) — one source of truth. Gold = aggregates shaped for serving (daily city AQI, station summaries, alerts). Each layer can be rebuilt from the previous one; bad source data never corrupts the serving layer directly.

**Q4. Batch or streaming?**
Both, by design. Batch: Airflow DAG runs ingestion + transforms hourly. Streaming path: Kafka producer/consumer (kafka/) emit/consume the same bronze schema for near-real-time readings. One transformation module serves both, avoiding logic duplication.

**Q5. Why ClickHouse?**
Columnar OLAP store: AQI analytics are aggregations over millions of timestamped rows (avg by city/day/hour), which columnar storage + MergeTree partitioning by month handles far faster than a row store. Schema in clickhouse/schema.sql. The demo serves the same gold tables from JSON so it deploys anywhere.

**Q6. Where does the data come from? Is it real?**
Station names/locations are real CPCB/state-board monitoring stations. Live clients for CPCB (data.gov.in) and OpenWeather exist in ingestion/api_clients.py and activate with API keys. For the offline demo, a seeded generator (ingestion/generator.py) produces reproducible hourly data from station profiles with diurnal traffic peaks and weather waves, and every record is labelled `generator-fallback`. AQI values are then genuinely computed from the generated pollutant concentrations — the pipeline, maths and aggregates are real; only the raw feed is simulated, and that is disclosed in the README and UI.

**Q7. How is data quality ensured?**
De-duplication on (station_id, timestamp), invalid-row drops, negative-value clamping, AQI bounded 0–500, plus 9 pytest tests covering category bands, breakpoint endpoints, determinism and every gold aggregation. Category distribution is shown on the Pipeline Monitor page.

**Q8. Why a Pipeline Monitor page?**
Data engineering is invisible in most demos. The page surfaces stages, record counts and quality checks from the actual run, so the backend can be demonstrated and examined, not just asserted.

**Q9. How does the map work?**
Leaflet + OpenStreetMap, loaded with dynamic import (ssr:false) because Leaflet needs the browser window. Markers are divIcons coloured by CPCB category with the AQI value inside; popups show latest/avg/max AQI and PM values per station.

**Q10. What is dbt doing here?**
models/ contains dbt-style SQL (staging + gold models + schema tests) expressing the same transforms declaratively in SQL for the ClickHouse warehouse — the Python transform is the executable demo of the identical logic.

**Q11. Scalability / future scope?**
Partitioned ClickHouse tables, Kafka streaming ingestion, Spark replacing the pure-Python transform at volume, live CPCB keys, AQI forecasting (ML on the silver layer), more cities, and public-health alert subscriptions.

**Q13. Do you have admin and client dashboards? What is the difference?**
Yes — two views of the same gold-layer data, split by user role. The **Client Dashboard** is public with no login, for citizens checking air quality: Command Dashboard (`/`), Live Map (`/map`), Analytics Explorer (`/analytics`) and Alerts Centre (`/alerts`); its navigation is labelled "CLIENT · PUBLIC VIEW" and carries an "Admin Login" link. The **Admin Dashboard** is the operator console at `/admin`, reached through a login screen (`/admin/login`, demo credentials admin / citypulse123, shown on the screen). Login sets a session flag (`sessionStorage citypulse_admin=1`) and the admin layout guards every admin page, redirecting to the login screen when the flag is absent; logout clears it. Inside, the admin gets the system overview (records, stations reporting, alerts, city averages), **Station Management** (`/admin/stations` — searchable/filterable table of all 24 stations), the **Pipeline Monitor** (`/admin/pipeline`) and **Alert Rules** (`/admin/alerts` — CPCB bands and the threshold rules as implemented in the pipeline). The difference: clients *consume* the analytics; the admin *operates the platform behind them* — same data, different responsibilities. (The demo login is client-side by design for the viva; production would move authentication to a server-side auth service.)

**Q12. What was the hardest part?**
Correct CPCB AQI maths (breakpoint interpolation + max sub-index rule) and making Leaflet build cleanly in Next.js SSR (solved with dynamic ssr:false + divIcons instead of default marker images).

## Report/PPT mapping
- Screenshots: take from the 5 routes after Vercel deployment.
- Architecture diagram: README mermaid block. Data-flow: Ingestion → Bronze → Silver → Gold → FastAPI → Next.js.
- Results chapter: use the Key Facts above verbatim (8,064 records, avg AQI 235.8, city table, category distribution, 9/9 tests).
- Appendix A: pipeline/transform.py · Appendix B: backend/main.py.
