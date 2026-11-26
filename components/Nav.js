"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
const LINKS = [["/","Command Dashboard"],["/map","Live Map"],["/analytics","Analytics Explorer"],["/alerts","Alerts Centre"],["/pipeline","Pipeline Monitor"]];
export default function Nav() {
  const path = usePathname();
  return (<header className="border-b border-line bg-panel/80 sticky top-0 z-[1000] backdrop-blur">
    <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center gap-4">
      <Link href="/" className="text-xl font-extrabold tracking-tight">City<span className="text-emerald-400">Pulse</span>
        <span className="ml-2 text-[11px] font-medium text-slate-400 hidden sm:inline">DELHI NCR SMART CITY ANALYTICS</span></Link>
      <nav className="flex flex-wrap gap-1 ml-auto">
        {LINKS.map(([href,label]) => (
          <Link key={href} href={href} className={"px-3 py-1.5 rounded-full text-sm " + (path === href ? "bg-emerald-500 text-slate-950 font-semibold" : "text-slate-300 hover:bg-slate-800")}>{label}</Link>))}
      </nav>
    </div></header>);
}
