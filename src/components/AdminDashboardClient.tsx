"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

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

export default function AdminDashboardClient() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentBookings, setRecentBookings] = useState<RecentBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview" | "bookings" | "cars" | "coupons">("overview");
  const router = useRouter();

  // Cars management state
  const [allBookings, setAllBookings] = useState<RecentBooking[]>([]);
  const [updatingBooking, setUpdatingBooking] = useState<number | null>(null);

  // Add car state
  const [showAddCar, setShowAddCar] = useState(false);
  const [carForm, setCarForm] = useState({
    make: "", model: "", year: 2024, type: "sedan",
    transmission: "automatic", fuel: "gasoline", seats: 5,
    pricePerDay: "", imageUrl: "", description: "", location: "",
    color: "", features: "",
  });
  const [addCarLoading, setAddCarLoading] = useState(false);

  // Coupon state
  const [couponsData, setCouponsData] = useState<Array<{
    id: number; code: string; discountPercent: number | null;
    discountAmount: string | null; maxUses: number | null;
    usedCount: number; active: boolean; expiresAt: string | null;
  }>>([]);
  const [showAddCoupon, setShowAddCoupon] = useState(false);
  const [couponForm, setCouponForm] = useState({
    code: "", discountPercent: "", discountAmount: "",
    minBookingAmount: "", maxUses: "",
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/admin/stats");
      if (res.status === 403) {
        router.push("/login");
        return;
      }
      const data = await res.json();
      setStats(data.stats);
      setRecentBookings(data.recentBookings || []);
    } catch {
      // ignore
    }
    setLoading(false);
  };

  const fetchAllBookings = async () => {
    try {
      const res = await fetch("/api/bookings");
      const data = await res.json();
      setAllBookings(data.bookings || []);
    } catch {
      // ignore
    }
  };

  const fetchCoupons = async () => {
    try {
      const res = await fetch("/api/coupons");
      const data = await res.json();
      setCouponsData(data.coupons || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (activeTab === "bookings") fetchAllBookings();
    if (activeTab === "coupons") fetchCoupons();
  }, [activeTab]);

  const updateBookingStatus = async (bookingId: number, status: string) => {
    setUpdatingBooking(bookingId);
    try {
      await fetch(`/api/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      fetchAllBookings();
      fetchStats();
    } catch {
      // ignore
    }
    setUpdatingBooking(null);
  };

  const handleAddCar = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddCarLoading(true);
    try {
      const features = carForm.features
        ? carForm.features.split(",").map((f) => f.trim()).filter(Boolean)
        : [];
      await fetch("/api/cars", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...carForm,
          year: Number(carForm.year),
          seats: Number(carForm.seats),
          features,
        }),
      });
      setShowAddCar(false);
      setCarForm({
        make: "", model: "", year: 2024, type: "sedan",
        transmission: "automatic", fuel: "gasoline", seats: 5,
        pricePerDay: "", imageUrl: "", description: "", location: "",
        color: "", features: "",
      });
      fetchStats();
    } catch {
      // ignore
    }
    setAddCarLoading(false);
  };

  const handleAddCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch("/api/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: couponForm.code,
          discountPercent: couponForm.discountPercent ? Number(couponForm.discountPercent) : null,
          discountAmount: couponForm.discountAmount || null,
          minBookingAmount: couponForm.minBookingAmount || null,
          maxUses: couponForm.maxUses ? Number(couponForm.maxUses) : null,
        }),
      });
      setShowAddCoupon(false);
      setCouponForm({ code: "", discountPercent: "", discountAmount: "", minBookingAmount: "", maxUses: "" });
      fetchCoupons();
    } catch {
      // ignore
    }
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
          <p className="text-gray-500 mt-1">Manage your fleet, bookings, and revenue</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-8 bg-gray-100 rounded-lg p-1 w-fit">
        {(["overview", "bookings", "cars", "coupons"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors capitalize ${
              activeTab === tab ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === "overview" && stats && (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
            {[
              { label: "Total Cars", value: stats.totalCars, icon: "🚗", color: "bg-blue-50 text-blue-600" },
              { label: "Total Bookings", value: stats.totalBookings, icon: "📋", color: "bg-purple-50 text-purple-600" },
              { label: "Revenue", value: `$${parseFloat(stats.totalRevenue).toFixed(0)}`, icon: "💰", color: "bg-green-50 text-green-600" },
              { label: "Customers", value: stats.totalCustomers, icon: "👥", color: "bg-orange-50 text-orange-600" },
              { label: "Active", value: stats.activeBookings, icon: "✅", color: "bg-cyan-50 text-cyan-600" },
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
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Car</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Dates</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {allBookings.map((b: {
                  id: number; carMake: string; carModel: string; startDate: string;
                  endDate: string; totalPrice: string; status: string;
                }) => (
                  <tr key={b.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-700">#{b.id}</td>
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

      {activeTab === "cars" && (
        <div>
          <div className="flex justify-end mb-4">
            <button
              onClick={() => setShowAddCar(!showAddCar)}
              className="bg-primary-600 hover:bg-primary-700 text-white font-semibold px-6 py-2.5 rounded-lg transition-colors"
            >
              {showAddCar ? "Cancel" : "+ Add Car"}
            </button>
          </div>

          {showAddCar && (
            <div className="bg-white rounded-xl border border-gray-100 p-6 mb-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Add New Car</h3>
              <form onSubmit={handleAddCar} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <input
                  type="text" placeholder="Make (e.g. Toyota)" required
                  value={carForm.make} onChange={e => setCarForm({...carForm, make: e.target.value})}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm"
                />
                <input
                  type="text" placeholder="Model (e.g. Camry)" required
                  value={carForm.model} onChange={e => setCarForm({...carForm, model: e.target.value})}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm"
                />
                <input
                  type="number" placeholder="Year" required
                  value={carForm.year} onChange={e => setCarForm({...carForm, year: parseInt(e.target.value)})}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm"
                />
                <select
                  value={carForm.type} onChange={e => setCarForm({...carForm, type: e.target.value})}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white"
                >
                  {["sedan","suv","sports","luxury","compact","van","truck","convertible"].map(t => (
                    <option key={t} value={t}>{t.charAt(0).toUpperCase()+t.slice(1)}</option>
                  ))}
                </select>
                <select
                  value={carForm.transmission} onChange={e => setCarForm({...carForm, transmission: e.target.value})}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white"
                >
                  <option value="automatic">Automatic</option>
                  <option value="manual">Manual</option>
                </select>
                <select
                  value={carForm.fuel} onChange={e => setCarForm({...carForm, fuel: e.target.value})}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white"
                >
                  <option value="gasoline">Gasoline</option>
                  <option value="diesel">Diesel</option>
                  <option value="electric">Electric</option>
                  <option value="hybrid">Hybrid</option>
                </select>
                <input
                  type="number" placeholder="Seats" required
                  value={carForm.seats} onChange={e => setCarForm({...carForm, seats: parseInt(e.target.value)})}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm"
                />
                <input
                  type="text" placeholder="Price per Day" required
                  value={carForm.pricePerDay} onChange={e => setCarForm({...carForm, pricePerDay: e.target.value})}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm"
                />
                <input
                  type="text" placeholder="Location (e.g. New York, NY)" required
                  value={carForm.location} onChange={e => setCarForm({...carForm, location: e.target.value})}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm"
                />
                <input
                  type="text" placeholder="Color"
                  value={carForm.color} onChange={e => setCarForm({...carForm, color: e.target.value})}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm"
                />
                <input
                  type="url" placeholder="Image URL"
                  value={carForm.imageUrl} onChange={e => setCarForm({...carForm, imageUrl: e.target.value})}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm"
                />
                <input
                  type="text" placeholder="Features (comma separated)"
                  value={carForm.features} onChange={e => setCarForm({...carForm, features: e.target.value})}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm"
                />
                <div className="sm:col-span-2 lg:col-span-3">
                  <textarea
                    placeholder="Description"
                    value={carForm.description} onChange={e => setCarForm({...carForm, description: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm resize-none" rows={3}
                  />
                </div>
                <div className="sm:col-span-2 lg:col-span-3 flex justify-end">
                  <button
                    type="submit" disabled={addCarLoading}
                    className="bg-primary-600 hover:bg-primary-700 text-white font-semibold px-8 py-2.5 rounded-lg disabled:opacity-50"
                  >
                    {addCarLoading ? "Adding..." : "Add Car"}
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="bg-white rounded-xl border border-gray-100 p-6 text-center text-gray-500">
            <p>Car fleet management is available through the Add Car form above and the <Link href="/cars" className="text-primary-600">car listing page</Link>.</p>
          </div>
        </div>
      )}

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
                <input
                  type="text" placeholder="Code (e.g. SAVE20)" required
                  value={couponForm.code} onChange={e => setCouponForm({...couponForm, code: e.target.value})}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm"
                />
                <input
                  type="number" placeholder="Discount % (e.g. 10)"
                  value={couponForm.discountPercent} onChange={e => setCouponForm({...couponForm, discountPercent: e.target.value})}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm"
                />
                <input
                  type="text" placeholder="Discount $ (e.g. 20.00)"
                  value={couponForm.discountAmount} onChange={e => setCouponForm({...couponForm, discountAmount: e.target.value})}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm"
                />
                <input
                  type="text" placeholder="Min Booking Amount"
                  value={couponForm.minBookingAmount} onChange={e => setCouponForm({...couponForm, minBookingAmount: e.target.value})}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm"
                />
                <input
                  type="number" placeholder="Max Uses"
                  value={couponForm.maxUses} onChange={e => setCouponForm({...couponForm, maxUses: e.target.value})}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm"
                />
                <div className="flex items-end">
                  <button
                    type="submit"
                    className="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2 rounded-lg"
                  >
                    Create Coupon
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
