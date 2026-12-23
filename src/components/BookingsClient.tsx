"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Booking {
  id: number;
  startDate: string;
  endDate: string;
  totalPrice: string;
  status: string;
  pickupLocation: string | null;
  dropoffLocation: string | null;
  notes: string | null;
  couponCode: string | null;
  discountAmount: string | null;
  createdAt: string;
  carId: number;
  carMake: string;
  carModel: string;
  carYear: number;
  carType: string;
  carImageUrl: string | null;
  carPricePerDay: string;
}

export default function BookingsClient() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [cancelingId, setCancelingId] = useState<number | null>(null);
  const [reviewModal, setReviewModal] = useState<Booking | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);
  const router = useRouter();

  const fetchBookings = async () => {
    try {
      const params = filter ? `?status=${filter}` : "";
      const res = await fetch(`/api/bookings${params}`);
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const data = await res.json();
      setBookings(data.bookings || []);
    } catch {
      setBookings([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    const controller = new AbortController();
    const params = filter ? `?status=${filter}` : "";
    fetch(`/api/bookings${params}`, { signal: controller.signal })
      .then(async res => {
        if (res.status === 401) { router.push("/login"); return null; }
        return res.json();
      })
      .then(data => { if (data) setBookings(data.bookings || []); })
      .catch(() => { if (!controller.signal.aborted) setBookings([]); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [filter, router]);

  const handleCancel = async (bookingId: number) => {
    setCancelingId(bookingId);
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "cancelled" }),
      });
      if (res.ok) {
        fetchBookings();
      }
    } catch {
      // ignore
    }
    setCancelingId(null);
  };

  const handleReview = async () => {
    if (!reviewModal) return;
    setReviewLoading(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          carId: reviewModal.carId,
          bookingId: reviewModal.id,
          rating: reviewRating,
          comment: reviewComment || null,
        }),
      });
      if (res.ok) {
        setReviewModal(null);
        setReviewRating(5);
        setReviewComment("");
      }
    } catch {
      // ignore
    }
    setReviewLoading(false);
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

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-screen">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Bookings</h1>
          <p className="text-gray-500 mt-1">View and manage your car rentals</p>
        </div>
        <Link
          href="/cars"
          className="bg-primary-600 hover:bg-primary-700 text-white font-semibold px-6 py-2.5 rounded-lg transition-colors shadow-sm"
        >
          + New Booking
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-6">
        {["", "confirmed", "active", "completed", "cancelled"].map((f) => (
          <button
            key={f}
            onClick={() => { setFilter(f); setLoading(true); }}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === f
                ? "bg-primary-600 text-white"
                : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
            }`}
          >
            {f ? f.charAt(0).toUpperCase() + f.slice(1) : "All"}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-100 p-6 animate-pulse">
              <div className="flex gap-4">
                <div className="w-32 h-24 bg-gray-200 rounded-lg" />
                <div className="flex-1 space-y-3">
                  <div className="h-5 bg-gray-200 rounded w-1/3" />
                  <div className="h-4 bg-gray-100 rounded w-1/2" />
                  <div className="h-4 bg-gray-100 rounded w-1/4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl border border-gray-100">
          <div className="text-5xl mb-4">📋</div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No bookings yet</h3>
          <p className="text-gray-500 mb-6">Start by browsing our available cars</p>
          <Link
            href="/cars"
            className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold px-6 py-2.5 rounded-lg transition-colors"
          >
            Browse Cars →
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="bg-white rounded-xl border border-gray-100 p-4 sm:p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href={`/cars/${booking.carId}`} className="flex-shrink-0">
                  <img
                    src={booking.carImageUrl || "/images/hero-bg.jpg"}
                    alt={`${booking.carMake} ${booking.carModel}`}
                    className="w-full sm:w-40 h-28 object-cover rounded-lg"
                  />
                </Link>
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <Link href={`/cars/${booking.carId}`} className="text-lg font-bold text-gray-900 hover:text-primary-600">
                        {booking.carYear} {booking.carMake} {booking.carModel}
                      </Link>
                      <span className={`ml-3 inline-flex text-xs font-semibold px-2.5 py-0.5 rounded-full ${statusColor(booking.status)}`}>
                        {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                      </span>
                    </div>
                    <p className="text-lg font-bold text-primary-600 hidden sm:block">
                      ${parseFloat(booking.totalPrice).toFixed(2)}
                    </p>
                  </div>
                  <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      {new Date(booking.startDate + "T00:00:00").toLocaleDateString()} – {new Date(booking.endDate + "T00:00:00").toLocaleDateString()}
                    </div>
                    {booking.pickupLocation && (
                      <div className="flex items-center gap-1">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        </svg>
                        {booking.pickupLocation}
                      </div>
                    )}
                    <div className="flex items-center gap-1 sm:hidden">
                      <span className="font-bold text-primary-600">${parseFloat(booking.totalPrice).toFixed(2)}</span>
                    </div>
                  </div>
                  {booking.couponCode && (
                    <p className="text-xs text-success-600 mt-1">
                      🏷️ Coupon: {booking.couponCode} (-${parseFloat(booking.discountAmount || "0").toFixed(2)})
                    </p>
                  )}
                  <div className="flex items-center gap-3 mt-4">
                    {(booking.status === "confirmed" || booking.status === "pending") && (
                      <button
                        onClick={() => handleCancel(booking.id)}
                        disabled={cancelingId === booking.id}
                        className="text-sm text-red-600 hover:text-red-700 font-medium border border-red-200 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
                      >
                        {cancelingId === booking.id ? "Cancelling..." : "Cancel Booking"}
                      </button>
                    )}
                    {booking.status === "completed" && (
                      <button
                        onClick={() => setReviewModal(booking)}
                        className="text-sm text-primary-600 hover:text-primary-700 font-medium border border-primary-200 px-3 py-1.5 rounded-lg hover:bg-primary-50 transition-colors"
                      >
                        Write Review
                      </button>
                    )}
                    <Link
                      href={`/cars/${booking.carId}`}
                      className="text-sm text-gray-500 hover:text-gray-700 font-medium"
                    >
                      View Car →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Review Modal */}
      {reviewModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-1">Write a Review</h3>
            <p className="text-sm text-gray-500 mb-6">
              {reviewModal.carYear} {reviewModal.carMake} {reviewModal.carModel}
            </p>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Rating</label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setReviewRating(star)}
                    className={`text-3xl transition-transform hover:scale-110 ${
                      star <= reviewRating ? "text-accent-500" : "text-gray-300"
                    }`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Comment (optional)</label>
              <textarea
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share your experience..."
                rows={4}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 resize-none"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => { setReviewModal(null); setReviewRating(5); setReviewComment(""); }}
                className="flex-1 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleReview}
                disabled={reviewLoading}
                className="flex-1 bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-50"
              >
                {reviewLoading ? "Submitting..." : "Submit Review"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
