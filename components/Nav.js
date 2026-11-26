"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
// Client (public) navigation — the admin area lives under /admin and is
// reached through the Admin Login link, not listed here.
const LINKS = [["/","Command Dashboard"],["/map","Live Map"],["/analytics","Analytics Explorer"],["/alerts","Alerts Centre"]];
export default function Nav() {
  const path = usePathname();
  if (path && path.startsWith("/admin")) return null; // admin has its own sidebar layout
  return (<header className="border-b border-line bg-panel/80 sticky top-0 z-[1000] backdrop-blur">
    <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center gap-4">
      <Link href="/" className="text-xl font-extrabold tracking-tight">City<span className="text-emerald-400">Pulse</span>
        <span className="ml-2 text-[11px] font-medium text-slate-400 hidden sm:inline">DELHI NCR SMART CITY ANALYTICS</span></Link>
      <span className="text-[10px] font-bold tracking-widest px-2 py-1 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30">CLIENT · PUBLIC VIEW</span>
      <nav className="flex flex-wrap gap-1 ml-auto items-center">
        {LINKS.map(([href,label]) => (
          <Link key={href} href={href} className={"px-3 py-1.5 rounded-full text-sm " + (path === href ? "bg-emerald-500 text-slate-950 font-semibold" : "text-slate-300 hover:bg-slate-800")}>{label}</Link>))}
        <Link href="/admin/login" className="px-3 py-1.5 rounded-full text-sm font-semibold border border-amber-400/50 text-amber-300 hover:bg-amber-400/10 ml-1">Admin Login</Link>
      </nav>
    </div></header>);
}
