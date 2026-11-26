import data from "./citypulse-data.json";
export const summary = data.summary;
export const stations = data.stations;
export const dailyCity = data.dailyCity;
export const hourly = data.hourly;
export const pollutants = data.pollutants;
export const alerts = data.alerts;
export const trends = data.trends;
export const CITIES = summary.cities;
// Official CPCB AQI category colours
export const CATEGORY_COLORS = {
  "Good": "#00b050", "Satisfactory": "#92d050", "Moderate": "#ffff00",
  "Poor": "#ff7e00", "Very Poor": "#ff0000", "Severe": "#7e0023",
};
export function aqiColor(aqi) {
  if (aqi <= 50) return "#00b050"; if (aqi <= 100) return "#92d050";
  if (aqi <= 200) return "#eab308"; if (aqi <= 300) return "#ff7e00";
  if (aqi <= 400) return "#ff0000"; return "#7e0023";
}
export function categoryOf(aqi) {
  if (aqi <= 50) return "Good"; if (aqi <= 100) return "Satisfactory";
  if (aqi <= 200) return "Moderate"; if (aqi <= 300) return "Poor";
  if (aqi <= 400) return "Very Poor"; return "Severe";
}
