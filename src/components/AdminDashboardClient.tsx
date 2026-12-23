"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import CarFleetManager from "./CarFleetManager";

interface Stats {
  totalCars: number;
  totalBookings: number;
  totalRevenue: string;
  totalCustomers: number;
  activeBookings: number;
  totalReviews: number;
}

interface RecentBooking {
  id: number;
  startDate: string;
  endDate: string;
  totalPrice: string;
  status: string;
  createdAt: string;
  carMake: string;
  carModel: string;
  userFirstName: string;
  userLastName: string;
  userEmail: string;
}

async function requestJson(url: string, options?: RequestInit) {
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "The request failed. Please retry.");
  return data;
}
type AdminTab = "overview" | "bookings" | "cars" | "coupons";

export default function AdminDashboardClient({ initialTab = "overview" }: { initialTab?: AdminTab }) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentBookings, setRecentBookings] = useState<RecentBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const activeTab = initialTab;
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [tabLoading, setTabLoading] = useState(initialTab === "bookings" || initialTab === "coupons");
  const [allBookings, setAllBookings] = useState<RecentBooking[]>([]);
  const [updatingBooking, setUpdatingBooking] = useState<number | null>(null);
  const router = useRouter();
  const [couponsData, setCouponsData] = useState<Array<{
    id: number; code: string; discountPercent: number | null;
    discountAmount: string | null; maxUses: number | null;
    usedCount: number; active: boolean; expiresAt: string | null;
  }>>([]);
  const [showAddCoupon, setShowAddCoupon] = useState(false);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponForm, setCouponForm] = useState({
    code: "", discountPercent: "", discountAmount: "", minBookingAmount: "", maxUses: "",
  });
  const refreshStats = useCallback(async () => {
    try {
      const data = await requestJson("/api/admin/stats");
      setStats(data.stats); setRecentBookings(data.recentBookings || []);
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to refresh statistics"); }
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    requestJson("/api/admin/stats", { signal: controller.signal })
      .then(data => { setStats(data.stats); setRecentBookings(data.recentBookings || []); })
      .catch(err => { if (!controller.signal.aborted) setError(err instanceof Error ? err.message : "Unable to load dashboard"); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);
  useEffect(() => {
    if (activeTab !== "bookings" && activeTab !== "coupons") return;
    const controller = new AbortController();
    requestJson(activeTab === "bookings" ? "/api/bookings" : "/api/coupons", { signal: controller.signal })
      .then(data => { if (activeTab === "bookings") setAllBookings(data.bookings || []); else setCouponsData(data.coupons || []); })
      .catch(err => { if (!controller.signal.aborted) setError(err instanceof Error ? err.message : "Unable to load data"); })
      .finally(() => { if (!controller.signal.aborted) setTabLoading(false); });
    return () => controller.abort();
  }, [activeTab]);

  const updateBookingStatus = async (bookingId: number, status: string) => {
    setUpdatingBooking(bookingId); setError(""); setSuccess("");
    try {
      await requestJson(`/api/bookings/${bookingId}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }),
      });
      const data = await requestJson("/api/bookings"); setAllBookings(data.bookings || []);
      setSuccess(`Booking #${bookingId} marked ${status}.`); await refreshStats();
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to update booking"); }
    finally { setUpdatingBooking(null); }
  };
  const handleAddCoupon = async (e: React.FormEvent) => {
    e.preventDefault(); setCouponLoading(true); setError(""); setSuccess("");
    try {
      await requestJson("/api/coupons", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponForm.code,
          discountPercent: couponForm.discountPercent ? Number(couponForm.discountPercent) : null,
          discountAmount: couponForm.discountAmount || null,
          minBookingAmount: couponForm.minBookingAmount || null,
          maxUses: couponForm.maxUses ? Number(couponForm.maxUses) : null,
        }),
      });
      const data = await requestJson("/api/coupons"); setCouponsData(data.coupons || []);
      setShowAddCoupon(false); setCouponForm({ code: "", discountPercent: "", discountAmount: "", minBookingAmount: "", maxUses: "" });
      setSuccess("Coupon created successfully.");
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to create coupon"); }
    finally { setCouponLoading(false); }
  };

  const statusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "confirmed": return "bg-blue-100 text-blue-800";
      case "active": return "bg-green-100 text-green-800";
      case "completed": return "bg-gray-100 text-gray-800";
      case "cancelled": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-screen">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1,2,3,4].map(i => <div key={i} className="h-28 bg-gray-200 rounded-xl" />)}
          </div>
          <div className="h-64 bg-gray-200 rounded-xl" />
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-screen">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-500 mt-1">Manage your fleet, customer bookings, and rental activity</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 mb-8 bg-gray-100 rounded-lg p-1 w-fit" aria-label="Admin sections">
        {(["overview", "bookings", "cars", "coupons"] as const).map((tab) => (
          <button
            key={tab}
            aria-pressed={activeTab === tab}
            onClick={() => { if (tab === activeTab) return; setError(""); setSuccess(""); setTabLoading(tab === "bookings" || tab === "coupons"); router.push(`/admin?tab=${tab}`, { scroll: false }); }}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors capitalize ${
              activeTab === tab ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {tab === "cars" ? "Fleet" : tab}
          </button>
        ))}
      </div>

      {error && <p role="alert" className="mb-6 rounded-lg bg-red-50 p-4 text-red-800">{error} <button type="button" onClick={() => window.location.reload()} className="ml-2 min-h-11 underline">Retry</button></p>}
      {success && <p role="status" className="mb-6 rounded-lg bg-green-50 p-4 text-green-800">{success}</p>}
      {tabLoading && <p role="status" className="mb-4 text-gray-600">Loading {activeTab}…</p>}

      {activeTab === "overview" && stats && (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
            {[
              { label: "Total Cars", value: stats.totalCars, icon: "🚗", color: "bg-blue-50 text-blue-600" },
              { label: "Total Bookings", value: stats.totalBookings, icon: "📋", color: "bg-purple-50 text-purple-600" },
              { label: "Completed rental value", value: `$${parseFloat(stats.totalRevenue).toFixed(0)}`, icon: "💰", color: "bg-green-50 text-green-600" },
              { label: "Customers", value: stats.totalCustomers, icon: "👥", color: "bg-orange-50 text-orange-600" },
              { label: "Rentals in progress", value: stats.activeBookings, icon: "✅", color: "bg-cyan-50 text-cyan-600" },
              { label: "Reviews", value: stats.totalReviews, icon: "⭐", color: "bg-yellow-50 text-yellow-600" },
            ].map((stat) => (
              <div key={stat.label} className="bg-white rounded-xl border border-gray-100 p-5">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl mb-3 ${stat.color}`}>
                  {stat.icon}
                </div>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-xs text-gray-500 mt-0.5">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* Recent Bookings */}
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100">
              <h2 className="text-lg font-bold text-gray-900">Recent Bookings</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Customer</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Car</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Dates</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Amount</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {!recentBookings.length && <tr><td colSpan={5} className="p-8 text-center text-gray-500">No bookings yet.</td></tr>}
                  {recentBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <p className="text-sm font-medium text-gray-900">{b.userFirstName} {b.userLastName}</p>
                        <p className="text-xs text-gray-500">{b.userEmail}</p>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">{b.carMake} {b.carModel}</td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {new Date(b.startDate + "T00:00:00").toLocaleDateString()} – {new Date(b.endDate + "T00:00:00").toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-gray-900">${parseFloat(b.totalPrice).toFixed(2)}</td>
                      <td className="px-6 py-4">
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusColor(b.status)}`}>
                          {b.status.charAt(0).toUpperCase() + b.status.slice(1)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {activeTab === "bookings" && (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-900">All Bookings</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Customer</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Car</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Dates</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {!tabLoading && !allBookings.length && <tr><td colSpan={7} className="p-8 text-center text-gray-500">No customer bookings yet.</td></tr>}
                {allBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-700">#{b.id}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{b.userFirstName} {b.userLastName}<span className="block text-xs text-gray-500">{b.userEmail}</span></td>
                    <td className="px-6 py-4 text-sm text-gray-700">{b.carMake} {b.carModel}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(b.startDate + "T00:00:00").toLocaleDateString()} – {new Date(b.endDate + "T00:00:00").toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold">${parseFloat(b.totalPrice).toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusColor(b.status)}`}>
                        {b.status.charAt(0).toUpperCase() + b.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-1">
                        {b.status === "confirmed" && (
                          <button
                            onClick={() => updateBookingStatus(b.id, "active")}
                            disabled={updatingBooking === b.id}
                            className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded hover:bg-green-100"
                          >
                            Activate
                          </button>
                        )}
                        {b.status === "active" && (
                          <button
                            onClick={() => updateBookingStatus(b.id, "completed")}
                            disabled={updatingBooking === b.id}
                            className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded hover:bg-blue-100"
                          >
                            Complete
                          </button>
                        )}
                        {b.status !== "cancelled" && b.status !== "completed" && (
                          <button
                            onClick={() => updateBookingStatus(b.id, "cancelled")}
                            disabled={updatingBooking === b.id}
                            className="text-xs bg-red-50 text-red-700 px-2 py-1 rounded hover:bg-red-100"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "cars" && <CarFleetManager onChanged={refreshStats} />}

      {activeTab === "coupons" && (
        <div>
          <div className="flex justify-end mb-4">
            <button
              onClick={() => setShowAddCoupon(!showAddCoupon)}
              className="bg-primary-600 hover:bg-primary-700 text-white font-semibold px-6 py-2.5 rounded-lg transition-colors"
            >
              {showAddCoupon ? "Cancel" : "+ Add Coupon"}
            </button>
          </div>

          {showAddCoupon && (
            <div className="bg-white rounded-xl border border-gray-100 p-6 mb-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Create Coupon</h3>
              <form onSubmit={handleAddCoupon} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <label className="space-y-1.5 text-sm font-medium text-gray-700">
                  <span>Coupon code</span>
                <input
                  type="text" placeholder="Code (e.g. SAVE20)" required
                  value={couponForm.code} onChange={e => setCouponForm({...couponForm, code: e.target.value})}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm"
                />
                </label>
                <label className="space-y-1.5 text-sm font-medium text-gray-700">
                  <span>Percentage discount</span>
                <input
                  type="number" placeholder="Discount % (e.g. 10)"
                  value={couponForm.discountPercent} onChange={e => setCouponForm({...couponForm, discountPercent: e.target.value})}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm"
                />
                </label>
                <label className="space-y-1.5 text-sm font-medium text-gray-700">
                  <span>Fixed discount (USD)</span>
                <input
                  type="text" placeholder="Discount $ (e.g. 20.00)"
                  value={couponForm.discountAmount} onChange={e => setCouponForm({...couponForm, discountAmount: e.target.value})}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm"
                />
                </label>
                <label className="space-y-1.5 text-sm font-medium text-gray-700">
                  <span>Minimum booking amount (USD)</span>
                <input
                  type="text" placeholder="Min Booking Amount"
                  value={couponForm.minBookingAmount} onChange={e => setCouponForm({...couponForm, minBookingAmount: e.target.value})}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm"
                />
                </label>
                <label className="space-y-1.5 text-sm font-medium text-gray-700">
                  <span>Maximum uses</span>
                <input
                  type="number" placeholder="Max Uses"
                  value={couponForm.maxUses} onChange={e => setCouponForm({...couponForm, maxUses: e.target.value})}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm"
                />
                </label>
                <div className="flex items-end">
                  <button
                    type="submit" disabled={couponLoading}
                    className="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2 rounded-lg"
                  >
                    {couponLoading ? "Creating…" : "Create Coupon"}
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100">
              <h2 className="text-lg font-bold text-gray-900">Coupons</h2>
            </div>
            {couponsData.length === 0 ? (
              <div className="p-8 text-center text-gray-500">No coupons yet</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Code</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Discount</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Uses</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {couponsData.map((c) => (
                      <tr key={c.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 font-mono text-sm font-semibold">{c.code}</td>
                        <td className="px-6 py-4 text-sm">
                          {c.discountPercent ? `${c.discountPercent}%` : c.discountAmount ? `$${c.discountAmount}` : "-"}
                        </td>
                        <td className="px-6 py-4 text-sm">{c.usedCount}/{c.maxUses || "∞"}</td>
                        <td className="px-6 py-4">
                          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${c.active ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                            {c.active ? "Active" : "Inactive"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
