import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import AdminDashboardClient from "@/components/AdminDashboardClient";

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  const initialTab = tab === "bookings" || tab === "cars" || tab === "coupons" ? tab : "overview";
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "admin") redirect("/cars");
  return (
    <>
      <Navbar />
      <AdminDashboardClient initialTab={initialTab} />
    </>
  );
}
