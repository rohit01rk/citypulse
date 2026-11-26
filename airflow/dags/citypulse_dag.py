"""Airflow DAG: hourly CityPulse ingestion + Bronze/Silver/Gold build.

In the demo deployment the pipeline is run directly with
``python3 -m pipeline.run_pipeline``; this DAG is the production
scheduler for the identical steps (same module, same functions).
"""
from datetime import datetime, timedelta
from airflow import DAG
from airflow.operators.bash import BashOperator

with DAG("citypulse_hourly", start_date=datetime(2026, 11, 1),
         schedule_interval="@hourly", catchup=False,
         default_args={"retries": 2, "retry_delay": timedelta(minutes=5)}) as dag:
    ingest = BashOperator(task_id="ingest_apis", bash_command="cd /opt/citypulse && python3 -m ingestion.api_clients")
    build = BashOperator(task_id="bronze_silver_gold", bash_command="cd /opt/citypulse && python3 -m pipeline.run_pipeline --days 14")
    quality = BashOperator(task_id="data_quality_checks", bash_command="cd /opt/citypulse && python3 -m pytest tests/ -q")
    ingest >> build >> quality
