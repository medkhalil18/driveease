import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BookingsClient from "@/components/BookingsClient";

export default async function BookingsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role === "admin") redirect("/admin?tab=bookings");
  return (
    <>
      <Navbar />
      <BookingsClient />
      <Footer />
    </>
  );
}
