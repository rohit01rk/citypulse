"""Live API clients (CPCB / OpenWeather) -- optional, key-gated.

CityPulse is designed to ingest from:
  * CPCB / data.gov.in air-quality API  (env: CPCB_API_KEY)
  * OpenWeather Air Pollution + Weather APIs (env: OPENWEATHER_API_KEY)

No keys are available in the demo environment, so ``fetch_live()``
returns an empty list and the pipeline falls back to the seeded
generator in ``ingestion/generator.py``.  Drop real keys into the
environment and the same pipeline consumes live records unchanged,
because both sources emit the bronze record schema documented in
``pipeline/transform.py``.
"""
import os

class CPCBClient:
    """Client for the CPCB AQI feed published via data.gov.in."""
    BASE_URL = "https://api.data.gov.in/resource/3b01bcb8-0b14-4abf-b6f2-c1bfd384ba69"
    def __init__(self, api_key=None):
        self.api_key = api_key or os.getenv("CPCB_API_KEY")
    def fetch_live(self):
        if not self.api_key:
            return []  # no key -> caller falls back to the generator
        import requests  # only needed on the live path
        resp = requests.get(self.BASE_URL, params={"api-key": self.api_key,
            "format": "json", "limit": 500, "filters[state]": "Delhi"}, timeout=30)
        resp.raise_for_status()
        return resp.json().get("records", [])

class OpenWeatherClient:
    """Client for OpenWeather air-pollution / weather endpoints."""
    BASE_URL = "http://api.openweathermap.org/data/2.5/air_pollution"
    def __init__(self, api_key=None):
        self.api_key = api_key or os.getenv("OPENWEATHER_API_KEY")
    def fetch_live(self, lat=28.6139, lng=77.2090):
        if not self.api_key:
            return []
        import requests
        resp = requests.get(self.BASE_URL, params={"lat": lat, "lon": lng,
            "appid": self.api_key}, timeout=30)
        resp.raise_for_status()
        return resp.json().get("list", [])
