import AdminShell from "@/components/AdminShell";
export const metadata = { title: "CityPulse Admin — Delhi NCR Smart City Analytics" };
export default function AdminLayout({ children }) {
  return <AdminShell>{children}</AdminShell>;
}
