# CityPulse — Real-Time Smart City Analytics Platform for Delhi NCR

**Major Project** · Rohit Kumar (Enrolment No. 230160203093) · BTech CSE, Final Year
GD Goenka University, Gurugram · **Guide:** Prakhar Mishra, Assistant Professor

CityPulse ingests hourly air-quality, weather and traffic data for **24 monitoring
stations across 5 Delhi NCR cities**, processes it through a Bronze → Silver → Gold
data pipeline, and presents it in a UI-rich command-centre web app: a live CPCB
colour-coded map, a command dashboard, an analytics explorer, an alerts centre and
a pipeline monitor that makes the data engineering visible.

## Real pipeline run — verified numbers (do not edit by hand)

Produced by `python3 -m pipeline.run_pipeline --days 14` (seed 42) and recorded in
`data/processed/run_summary.json`:

| Metric | Value |
|---|---|
| Total records (silver) | **8064** |
| Bronze records | 8064 |
| Stations | **24** |
| Cities | Delhi, Faridabad, Ghaziabad, Gurugram, Noida |
| Date range | 2026-11-13 → 2026-11-26 (14 days, hourly) |
| NCR average AQI | **235.8** |
| Worst station (period avg) | Loni, Ghaziabad |
| Best station (period avg) | Lodhi Road (IMD) |
| Active alerts generated | 24 |
| Duplicates / invalid dropped | 0 |
| Null AQI rows | 0 |
| Data source | `generator-fallback` (no live API key in the demo environment — see Data Sources) |

### Average AQI by city
| City | Avg AQI |
|---|---|
| Delhi | 234.6 |
| Faridabad | 229.4 |
| Ghaziabad | 269.0 |
| Gurugram | 234.3 |
| Noida | 220.1 |

### AQI category distribution (silver layer, CPCB bands)
| Category | Records |
|---|---|
| Good | 0 |
| Satisfactory | 346 |
| Moderate | 2534 |
| Poor | 2537 |
| Very Poor | 2619 |
| Severe | 28 |

### Tests
**9 pytest tests, all passing** (`tests/test_pipeline.py`): CPCB category bands,
sub-index endpoints/capping, AQI = max(PM2.5, PM10) sub-index, station coverage,
generator determinism, silver de-duplication/enrichment, gold aggregations, alerts, hourly pattern.

## Architecture

```mermaid
flowchart LR
  A[CPCB / data.gov.in API] --> B[Ingestion<br/>ingestion/api_clients.py]
  W[OpenWeather API] --> B
  G[Seeded generator fallback<br/>ingestion/generator.py] --> B
  B --> C[Bronze<br/>raw hourly records]
  C --> D[Silver<br/>cleaned + CPCB AQI<br/>pipeline/transform.py]
  D --> E[Gold<br/>daily city, stations,<br/>hourly, alerts]
  E --> F[ClickHouse schema<br/>clickhouse/schema.sql]
  E --> H[FastAPI<br/>backend/main.py]
  H --> I[Next.js 14 UI<br/>Dashboard · Map · Analytics<br/>Alerts · Pipeline Monitor]
  K[Kafka producer/consumer<br/>kafka/] -. streaming path .-> D
  AF[Airflow DAG<br/>airflow/dags/] -. hourly schedule .-> B
  DBT[dbt-style models<br/>models/] -. same transforms in SQL .-> E
```

## UI pages
| Page | Route | What it shows |
|---|---|---|
| Command Dashboard | `/` | KPI cards (NCR avg AQI, worst/best station, alerts, stations live, records), AQI trend, city comparison, pollutant averages, latest alerts, station leaderboard |
| Live Map | `/map` | Leaflet map of NCR, CPCB colour-coded AQI markers with station popups, category legend |
| Analytics Explorer | `/analytics` | City/date/pollutant filters, daily city charts, pollutant-by-city, hourly pattern chart + 24-hour AQI heat strip, daily city table |
| Alerts Centre | `/alerts` | Critical (AQI > 300) and Warning (201–300) alert cards generated from the last 48 h |
| Pipeline Monitor | `/pipeline` | Pipeline stages, real run summary, data-quality category distribution (also available inside the admin console) |
| Admin Login | `/admin/login` | Demo admin login screen (credentials below) |
| Admin Dashboard | `/admin` | Operator overview KPIs + quick links (login required) |
| Station Management | `/admin/stations` | Searchable/filterable table of all 24 stations (login required) |
| Admin Pipeline Monitor | `/admin/pipeline` | Pipeline stages, run summary, data quality (login required) |
| Alert Rules | `/admin/alerts` | CPCB bands, alert threshold rules, current alerts (login required) |

## Admin & Client Dashboards
CityPulse has **two views of the same data**, split by who is using the system:

**Client Dashboard (public, no login)** — for citizens, students and anyone who
wants to check Delhi NCR air quality:
- `/` Command Dashboard, `/map` Live Map, `/analytics` Analytics Explorer,
  `/alerts` Alerts Centre. The top navigation is labelled "CLIENT · PUBLIC VIEW".

**Admin Dashboard (login required)** — for the operator running the platform:
- `/admin/login` — login screen. **Demo credentials: username `admin`,
  password `citypulse123`** (checked client-side for the project demo and shown
  on the login screen; a production system would use a server-side auth service).
  A successful login sets `sessionStorage citypulse_admin=1`; the admin layout
  (`components/AdminShell.js`) guards every other `/admin` page and redirects
  back to the login screen when that flag is missing. Logout clears it.
- `/admin` — system overview: records processed (8,064), stations reporting
  (24/24), cities (5), NCR average AQI (235.8), active alerts (24), city averages.
- `/admin/stations` — station management: all 24 stations with latest/average
  AQI, category and reporting status, with search and city filter.
- `/admin/pipeline` — the Pipeline Monitor inside the admin console.
- `/admin/alerts` — alert rules: CPCB category bands and the threshold rules
  exactly as implemented (`gold_alerts()` in `pipeline/transform.py`: last
  48 h, one alert per station at its worst reading, AQI > 300 critical,
  201–300 warning), plus the current 24 alerts (21 critical, 3 warning).

## Data sources
Live clients exist in `ingestion/api_clients.py` (CPCB via data.gov.in, env
`CPCB_API_KEY`; OpenWeather, env `OPENWEATHER_API_KEY`). With no key available the
pipeline falls back to `ingestion/generator.py`: a seeded, reproducible generator
built on real station profiles (names/locations below), CPCB breakpoint AQI maths,
diurnal traffic peaks and a multi-day weather wave. Both paths emit the same bronze
schema, so live keys drop in without code changes. **Generated data is clearly
labelled `generator-fallback` in every record and in the UI footer/Pipeline Monitor.**

## Monitoring stations (24)
| ID | Station | City | Lat | Lng |
|---|---|---|---|---|
| DEL-01 | Anand Vihar | Delhi | 28.6502 | 77.3158 |
| DEL-02 | RK Puram | Delhi | 28.5635 | 77.1869 |
| DEL-03 | IGI Airport (T3) | Delhi | 28.5623 | 77.1167 |
| DEL-04 | Punjabi Bagh | Delhi | 28.6685 | 77.131 |
| DEL-05 | Rohini | Delhi | 28.7495 | 77.0565 |
| DEL-06 | Dwarka Sector 8 | Delhi | 28.571 | 77.0718 |
| DEL-07 | Mandir Marg | Delhi | 28.6364 | 77.201 |
| DEL-08 | Patparganj | Delhi | 28.6237 | 77.2872 |
| DEL-09 | Wazirpur | Delhi | 28.6822 | 77.1649 |
| DEL-10 | Lodhi Road (IMD) | Delhi | 28.5918 | 77.2273 |
| GGN-01 | Sector 51, Gurugram | Gurugram | 28.4423 | 77.0652 |
| GGN-02 | Vikas Sadan, Gurugram | Gurugram | 28.4506 | 77.0263 |
| GGN-03 | Manesar | Gurugram | 28.3573 | 76.937 |
| GGN-04 | Golf Course Road, Gurugram | Gurugram | 28.4512 | 77.0977 |
| NOI-01 | Sector 62, Noida | Noida | 28.6247 | 77.3578 |
| NOI-02 | Sector 116, Noida | Noida | 28.5775 | 77.3942 |
| NOI-03 | Sector 1, Noida | Noida | 28.5899 | 77.3115 |
| NOI-04 | Knowledge Park III, Greater Noida | Noida | 28.4728 | 77.482 |
| GHZ-01 | Vasundhara, Ghaziabad | Ghaziabad | 28.6635 | 77.368 |
| GHZ-02 | Indirapuram, Ghaziabad | Ghaziabad | 28.6409 | 77.3665 |
| GHZ-03 | Loni, Ghaziabad | Ghaziabad | 28.7515 | 77.2864 |
| FBD-01 | Sector 16A, Faridabad | Faridabad | 28.433 | 77.31 |
| FBD-02 | Ballabgarh, Faridabad | Faridabad | 28.339 | 77.318 |
| FBD-03 | NIT, Faridabad | Faridabad | 28.452 | 77.306 |

## Tech stack
Python 3.12 · FastAPI · Apache Kafka (stubs + Compose) · Apache Airflow (DAG) ·
ClickHouse (schema) · dbt-style SQL models · Next.js 14 · React 18 · Tailwind CSS ·
Recharts · Leaflet / OpenStreetMap · Docker Compose · pytest · GitHub Actions CI

## Setup
```bash
# 1. Pipeline (generates data/processed/* and lib/citypulse-data.json)
python3 -m pipeline.run_pipeline --days 14
python3 -m pytest tests/ -q            # 9 tests

# 2. API (optional — the web app ships with the generated data)
pip install fastapi uvicorn && uvicorn backend.main:app --port 8000
#   /, /health, /api/stations, /api/cities, /api/trends, /api/alerts, /api/pipeline

# 3. Web app
npm install && npm run build && npm start     # http://localhost:3000

# 4. Full architecture (Kafka + ClickHouse + Airflow + API + Web)
docker compose up
```

## File structure
```
citypulse/
├── app/                  Next.js pages: page.js (dashboard), map/, analytics/, alerts/, pipeline/, admin/ (login, dashboard, stations, pipeline, alerts)
├── components/           Nav.js (client nav), AdminShell.js (admin sidebar + login guard), Charts.js (Recharts), MapView.js (Leaflet, dynamic ssr:false)
├── lib/                  data.js + citypulse-data.json (gold data consumed by the UI)
├── ingestion/            stations.py (24 stations), generator.py, api_clients.py (CPCB/OpenWeather)
├── pipeline/             transform.py (Bronze→Silver→Gold, appendix code), run_pipeline.py
├── backend/              main.py (FastAPI, appendix code), requirements.txt, Dockerfile
├── data/processed/       bronze_raw.csv/json, silver_clean.csv, gold_*.json/csv, run_summary.json
├── clickhouse/schema.sql · airflow/dags/citypulse_dag.py · kafka/producer.py, consumer.py
├── models/               dbt-style SQL: stg_aqi, fct_daily_city, fct_station_summary, schema.yml
├── tests/test_pipeline.py (9 tests) · .github/workflows/ci.yml · docker-compose.yml
└── docs/VIVA_NOTES.md    Viva Q&A and key facts for the report/PPT
```

## Screenshots
<!-- TODO after deployment: add screenshots of /, /map, /analytics, /alerts, /pipeline here -->

## Viva points (short version — full Q&A in docs/VIVA_NOTES.md)
- AQI is **computed**, not copied: CPCB breakpoint interpolation per pollutant, overall AQI = max sub-index; categories per CPCB bands (Good 0–50 … Severe 401–500).
- Medallion architecture: Bronze keeps raw data for replay, Silver is the cleaned single source of truth, Gold is optimised for serving.
- The Pipeline Monitor page exists so the backend is demonstrable in a viva, not just claimed.
- Batch (Airflow/generator) and streaming (Kafka) paths share one bronze schema and one transformation module.
