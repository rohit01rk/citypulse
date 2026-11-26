"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

// Admin area shell: sidebar navigation + login guard.
// The login page (/admin/login) is rendered bare, without sidebar or guard.
// Every other /admin page requires sessionStorage citypulse_admin=1,
// set by the demo login screen; otherwise the user is sent to the login page.
const ADMIN_LINKS = [
  ["/admin", "Admin Dashboard"],
  ["/admin/stations", "Station Management"],
  ["/admin/pipeline", "Pipeline Monitor"],
  ["/admin/alerts", "Alert Rules"],
];
export default function AdminShell({ children }) {
  const path = usePathname();
  const router = useRouter();
  const [authed, setAuthed] = useState(false);
  const isLogin = path === "/admin/login";

  useEffect(() => {
    if (isLogin) return;
    if (sessionStorage.getItem("citypulse_admin") === "1") {
      setAuthed(true);
    } else {
      router.replace("/admin/login");
    }
  }, [isLogin, router]);

  if (isLogin) return <>{children}</>;
  if (!authed) {
    return <div className="card text-center text-slate-400 py-10">Checking admin session — redirecting to login if needed…</div>;
  }
  const logout = () => {
    sessionStorage.removeItem("citypulse_admin");
    router.push("/");
  };
  return (
    <div className="flex flex-col md:flex-row gap-5 items-start">
      <aside className="w-full md:w-60 shrink-0 card md:sticky md:top-6">
        <div className="text-lg font-extrabold">City<span className="text-amber-400">Pulse</span>
          <span className="block text-[10px] font-bold tracking-widest text-amber-300 mt-0.5">ADMIN CONSOLE</span></div>
        <nav className="mt-4 flex md:flex-col flex-wrap gap-1">
          {ADMIN_LINKS.map(([href, label]) => (
            <Link key={href} href={href} className={"px-3 py-2 rounded-lg text-sm block " + (path === href ? "bg-amber-400 text-slate-950 font-semibold" : "text-slate-300 hover:bg-slate-800")}>{label}</Link>))}
          <Link href="/" className="px-3 py-2 rounded-lg text-sm block text-sky-300 hover:bg-slate-800">← Back to Client Site</Link>
          <button onClick={logout} className="px-3 py-2 rounded-lg text-sm text-left text-red-300 hover:bg-slate-800 w-full">Logout</button>
        </nav>
      </aside>
      <div className="flex-1 min-w-0 w-full">{children}</div>
    </div>
  );
}
