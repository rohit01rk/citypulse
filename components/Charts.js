"use client";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend } from "recharts";
const tip = { contentStyle: { background: "#111a2e", border: "1px solid #1e2a44", borderRadius: 8, color: "#e2e8f0" } };
export function TrendChart({ data }) {
  return (<ResponsiveContainer width="100%" height={280}>
    <LineChart data={data}><CartesianGrid stroke="#1e2a44" /><XAxis dataKey="date" tick={{ fill: "#94a3b8", fontSize: 11 }} tickFormatter={(d) => d.slice(5)} /><YAxis tick={{ fill: "#94a3b8" }} domain={[0, 400]} />
      <Tooltip {...tip} /><Legend />
      <Line type="monotone" dataKey="avg_aqi" name="NCR avg AQI" stroke="#38bdf8" strokeWidth={2.5} dot={false} />
      <Line type="monotone" dataKey="max_aqi" name="Max AQI" stroke="#f43f5e" strokeWidth={1.5} dot={false} />
    </LineChart></ResponsiveContainer>);
}
export function CityBarChart({ data }) {
  return (<ResponsiveContainer width="100%" height={280}>
    <BarChart data={data}><CartesianGrid stroke="#1e2a44" /><XAxis dataKey="city" tick={{ fill: "#94a3b8", fontSize: 12 }} /><YAxis tick={{ fill: "#94a3b8" }} domain={[0, 400]} />
      <Tooltip {...tip} />
      <Bar dataKey="avg_aqi" name="Avg AQI" radius={[6, 6, 0, 0]}>{data.map((d, i) => <Cell key={i} fill={d.color} />)}</Bar>
    </BarChart></ResponsiveContainer>);
}
export function PollutantChart({ data }) {
  return (<ResponsiveContainer width="100%" height={280}>
    <BarChart data={data} layout="vertical"><CartesianGrid stroke="#1e2a44" /><XAxis type="number" tick={{ fill: "#94a3b8" }} /><YAxis type="category" dataKey="name" tick={{ fill: "#94a3b8", fontSize: 12 }} width={52} />
      <Tooltip {...tip} /><Bar dataKey="value" name="Avg concentration" fill="#a78bfa" radius={[0, 6, 6, 0]} />
    </BarChart></ResponsiveContainer>);
}
export function HourlyChart({ data }) {
  return (<ResponsiveContainer width="100%" height={280}>
    <LineChart data={data}><CartesianGrid stroke="#1e2a44" /><XAxis dataKey="hour" tick={{ fill: "#94a3b8", fontSize: 11 }} tickFormatter={(h) => h + ":00"} /><YAxis tick={{ fill: "#94a3b8" }} />
      <Tooltip {...tip} /><Legend />
      <Line type="monotone" dataKey="avg_aqi" name="Avg AQI" stroke="#fb923c" strokeWidth={2.5} dot={false} />
      <Line type="monotone" dataKey="avg_traffic" name="Traffic index" stroke="#34d399" strokeWidth={1.5} dot={false} />
    </LineChart></ResponsiveContainer>);
}
