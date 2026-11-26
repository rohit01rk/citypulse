"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

// Demo admin login — credentials are checked client-side for the project
// demo (no real auth backend). In production this would be a server-side
// auth service; for the viva demo the credentials are shown on screen.
const DEMO_USER = "admin";
const DEMO_PASS = "citypulse123";
export default function AdminLogin() {
  const router = useRouter();
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [error, setError] = useState("");
  const submit = (e) => {
    e.preventDefault();
    if (user === DEMO_USER && pass === DEMO_PASS) {
      sessionStorage.setItem("citypulse_admin", "1");
      router.push("/admin");
    } else {
      setError("Invalid username or password. Use the demo credentials shown below.");
    }
  };
  return (<div className="max-w-md mx-auto mt-10 space-y-4">
    <div className="card">
      <h1 className="text-2xl font-extrabold">Admin <span className="text-amber-400">Login</span></h1>
      <p className="text-sm text-slate-400 mt-1">CityPulse operator console — pipeline, stations and alert rules. The public client dashboard needs no login.</p>
      <form onSubmit={submit} className="mt-5 space-y-3">
        <div><label className="kpi-label block mb-1">Username</label>
          <input value={user} onChange={(e) => setUser(e.target.value)} autoComplete="username"
            className="w-full bg-slate-900/70 border border-line rounded-lg px-3 py-2 text-sm outline-none focus:border-amber-400" placeholder="admin" /></div>
        <div><label className="kpi-label block mb-1">Password</label>
          <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} autoComplete="current-password"
            className="w-full bg-slate-900/70 border border-line rounded-lg px-3 py-2 text-sm outline-none focus:border-amber-400" placeholder="••••••••••" /></div>
        {error && <p className="text-sm text-red-300 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">{error}</p>}
        <button type="submit" className="w-full bg-amber-400 text-slate-950 font-bold rounded-lg py-2 text-sm hover:bg-amber-300">Login to Admin Dashboard</button>
      </form>
      <div className="mt-5 bg-slate-900/60 rounded-lg px-3 py-2 text-sm">
        <div className="kpi-label">Demo credentials</div>
        <div className="mt-1">Username: <b>admin</b> · Password: <b>citypulse123</b></div>
      </div>
    </div>
    <p className="text-center text-sm"><Link href="/" className="text-sky-300 underline">← Back to the public client dashboard</Link></p>
  </div>);
}
