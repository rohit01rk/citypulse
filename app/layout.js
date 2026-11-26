import "./globals.css";
import Nav from "@/components/Nav";
export const metadata = { title: "CityPulse — Delhi NCR Smart City Analytics", description: "Real-time AQI, weather and traffic analytics for Delhi NCR" };
export default function RootLayout({ children }) {
  return (<html lang="en"><body>
    <Nav />
    <main className="max-w-7xl mx-auto px-4 py-6">{children}</main>
    <footer className="max-w-7xl mx-auto px-4 pb-8 text-xs text-slate-500">CityPulse — Major Project by Rohit Kumar (230160203093), GD Goenka University · Guide: Prakhar Mishra · Data: CPCB bands; demo run uses the seeded offline generator (see Pipeline Monitor).</footer>
  </body></html>);
}
