"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

interface Car {
  id: number;
  make: string;
  model: string;
  year: number;
  type: string;
  transmission: string;
  fuel: string;
  seats: number;
  pricePerDay: string;
  imageUrl: string | null;
  images: string | null;
  description: string | null;
  features: string | null;
  location: string;
  color: string | null;
  mileage: number | null;
  avgRating: string | null;
  totalReviews: number;
}

interface Review {
  id: number;
  rating: number;
  comment: string | null;
  createdAt: string;
  userName: string;
  userLastName: string;
}

interface BookedDate {
  startDate: string;
  endDate: string;
}

export default function CarDetailClient({ carId }: { carId: string }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [car, setCar] = useState<Car | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [bookedDates, setBookedDates] = useState<BookedDate[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponApplied, setCouponApplied] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  const [startDate, setStartDate] = useState(searchParams.get("startDate") || "");
  const [endDate, setEndDate] = useState(searchParams.get("endDate") || "");

  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    fetch("/api/auth/me").then(res => res.json()).then(data => setIsAdmin(data.user?.role === "admin")).catch(() => {});
    fetch(`/api/cars/${carId}`)
      .then((res) => res.json())
      .then((data) => {
        setCar(data.car);
        setReviews(data.reviews || []);
        setBookedDates(data.bookedDates || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [carId]);

  const daysBetween = (s: string, e: string) => {
    const diff = new Date(e).getTime() - new Date(s).getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  const days = startDate && endDate ? daysBetween(startDate, endDate) : 0;
  const subtotal = car ? days * parseFloat(car.pricePerDay) : 0;
  const totalPrice = Math.max(0, subtotal - couponDiscount);

  const handleApplyCoupon = async () => {
    if (!couponCode) return;
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponCode, bookingAmount: subtotal }),
      });
      const data = await res.json();
      if (res.ok) {
        setCouponDiscount(data.discount);
        setCouponApplied(true);
        setError("");
      } else {
        setError(data.error);
        setCouponDiscount(0);
        setCouponApplied(false);
      }
    } catch {
      setError("Failed to validate coupon");
    }
  };

  const handleBook = async () => {
    setError("");
    setSuccess("");

    if (!startDate || !endDate) {
      setError("Please select dates");
      return;
    }

    if (days <= 0) {
      setError("End date must be after start date");
      return;
    }

    setBookingLoading(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          carId: parseInt(carId),
          startDate,
          endDate,
          pickupLocation: car?.location,
          dropoffLocation: car?.location,
          couponCode: couponApplied ? couponCode : undefined,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setSuccess("Booking confirmed! Redirecting to your bookings...");
        setTimeout(() => router.push("/bookings"), 2000);
      } else {
        if (res.status === 401) {
          setError("Please sign in to book a car");
          setTimeout(() => router.push("/login"), 1500);
        } else {
          setError(data.error || "Booking failed");
        }
      }
    } catch {
      setError("Something went wrong");
    }
    setBookingLoading(false);
  };

  const isDateBooked = (dateStr: string) => {
    const d = new Date(dateStr).getTime();
    return bookedDates.some((b) => {
      const s = new Date(b.startDate).getTime();
      const e = new Date(b.endDate).getTime();
      return d >= s && d <= e;
    });
  };

  if (loading) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-screen">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4" />
          <div className="h-96 bg-gray-200 rounded-xl" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              <div className="h-6 bg-gray-200 rounded w-3/4" />
              <div className="h-4 bg-gray-100 rounded w-full" />
              <div className="h-4 bg-gray-100 rounded w-2/3" />
            </div>
            <div className="h-80 bg-gray-200 rounded-xl" />
          </div>
        </div>
      </main>
    );
  }

  if (!car) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center min-h-screen">
        <div className="text-5xl mb-4">😕</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Car not found</h2>
        <Link href="/cars" className="text-primary-600 hover:text-primary-700 font-medium">
          Browse available cars →
        </Link>
      </main>
    );
  }

  const features: string[] = car.features ? JSON.parse(car.features) : [];

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-screen">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link href="/" className="hover:text-primary-600">Home</Link>
        <span>/</span>
        <Link href="/cars" className="hover:text-primary-600">Cars</Link>
        <span>/</span>
        <span className="text-gray-900">{car.make} {car.model}</span>
      </nav>

      {/* Hero Image */}
      <div className="rounded-2xl overflow-hidden h-64 sm:h-80 lg:h-96 mb-8 relative">
        <img
          src={car.imageUrl || "/images/hero-bg.jpg"}
          alt={`${car.make} ${car.model}`}
          className="w-full h-full object-cover"
        />
        <div className="absolute bottom-4 left-4 flex gap-2">
          <span className="bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full text-sm font-semibold capitalize">
            {car.type}
          </span>
          {car.avgRating && parseFloat(car.avgRating) > 0 && (
            <span className="bg-accent-500 text-white px-3 py-1.5 rounded-full text-sm font-semibold">
              ★ {parseFloat(car.avgRating).toFixed(1)} ({car.totalReviews})
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Car Details */}
        <div className="lg:col-span-2 space-y-8">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">
              {car.year} {car.make} {car.model}
            </h1>
            <div className="flex items-center gap-2 mt-2 text-gray-500">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              {car.location}
            </div>
          </div>

          {/* Specs Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: "Seats", value: car.seats.toString(), icon: "👤" },
              { label: "Transmission", value: car.transmission, icon: "⚙️" },
              { label: "Fuel", value: car.fuel, icon: "⛽" },
              { label: "Color", value: car.color || "N/A", icon: "🎨" },
            ].map((spec) => (
              <div key={spec.label} className="bg-gray-50 rounded-xl p-4 text-center">
                <span className="text-2xl">{spec.icon}</span>
                <p className="text-xs text-gray-500 mt-1">{spec.label}</p>
                <p className="font-semibold text-gray-900 capitalize">{spec.value}</p>
              </div>
            ))}
          </div>

          {/* Description */}
          {car.description && (
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-3">About This Car</h2>
              <p className="text-gray-600 leading-relaxed">{car.description}</p>
            </div>
          )}

          {/* Features */}
          {features.length > 0 && (
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-3">Features</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {features.map((feature: string) => (
                  <div key={feature} className="flex items-center gap-2 text-sm text-gray-700">
                    <svg className="w-4 h-4 text-success-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    {feature}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Mileage */}
          {car.mileage && (
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <span>📊 Mileage: {car.mileage.toLocaleString()} miles</span>
            </div>
          )}

          {/* Reviews */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Reviews ({reviews.length})
            </h2>
            {reviews.length === 0 ? (
              <p className="text-gray-500 bg-gray-50 rounded-xl p-6 text-center">
                No reviews yet. Be the first to review this car!
              </p>
            ) : (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <div key={review.id} className="bg-gray-50 rounded-xl p-5">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center font-semibold text-sm">
                          {review.userName[0]}{review.userLastName[0]}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">
                            {review.userName} {review.userLastName}
                          </p>
                          <p className="text-xs text-gray-500">
                            {new Date(review.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <span
                            key={star}
                            className={`text-lg ${star <= review.rating ? "text-accent-500" : "text-gray-300"}`}
                          >
                            ★
                          </span>
                        ))}
                      </div>
                    </div>
                    {review.comment && (
                      <p className="text-gray-600 text-sm mt-2">{review.comment}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Booking Sidebar */}
        {isAdmin ? <aside className="rounded-2xl border border-gray-200 bg-gray-50 p-6 h-fit">
          <h2 className="text-xl font-bold text-gray-900">Manage this vehicle</h2>
          <p className="mt-3 text-gray-600">Update specifications, pricing, and availability in your fleet dashboard. Reservations are made through customer accounts.</p>
          <Link href="/admin?tab=cars" className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-primary-600 px-5 py-2.5 font-semibold text-white hover:bg-primary-700">Manage fleet</Link>
        </aside> : <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 sticky top-24">
            <div className="text-center mb-6">
              <span className="text-3xl font-bold text-primary-600">
                ${parseFloat(car.pricePerDay).toFixed(0)}
              </span>
              <span className="text-gray-500">/day</span>
            </div>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">
                  Pick-up Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  min={today}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    setCouponApplied(false);
                    setCouponDiscount(0);
                  }}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">
                  Return Date
                </label>
                <input
                  type="date"
                  value={endDate}
                  min={startDate || today}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    setCouponApplied(false);
                    setCouponDiscount(0);
                  }}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>

            {/* Coupon */}
            <div className="mb-6">
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">
                Coupon Code
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter code..."
                  value={couponCode}
                  onChange={(e) => {
                    setCouponCode(e.target.value);
                    setCouponApplied(false);
                    setCouponDiscount(0);
                  }}
                  className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500"
                />
                <button
                  onClick={handleApplyCoupon}
                  disabled={!couponCode || !startDate || !endDate}
                  className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
                >
                  Apply
                </button>
              </div>
              {couponApplied && (
                <p className="text-xs text-success-600 mt-1">
                  ✓ Coupon applied! -${couponDiscount.toFixed(2)}
                </p>
              )}
            </div>

            {/* Price Breakdown */}
            {days > 0 && (
              <div className="border-t border-gray-100 pt-4 mb-6 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">
                    ${parseFloat(car.pricePerDay).toFixed(0)} × {days} day{days > 1 ? "s" : ""}
                  </span>
                  <span className="text-gray-900">${subtotal.toFixed(2)}</span>
                </div>
                {couponDiscount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-success-600">Discount</span>
                    <span className="text-success-600">-${couponDiscount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-bold pt-2 border-t border-gray-100">
                  <span>Total</span>
                  <span className="text-primary-600">${totalPrice.toFixed(2)}</span>
                </div>
              </div>
            )}

            {error && (
              <div className="bg-red-50 text-red-700 text-sm px-4 py-3 rounded-lg mb-4">
                {error}
              </div>
            )}

            {success && (
              <div className="bg-green-50 text-green-700 text-sm px-4 py-3 rounded-lg mb-4">
                {success}
              </div>
            )}

            <button
              onClick={handleBook}
              disabled={bookingLoading || !startDate || !endDate || days <= 0}
              className="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 rounded-lg transition-all shadow-lg shadow-primary-600/25 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {bookingLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Booking...
                </span>
              ) : (
                "Book Now"
              )}
            </button>

            <p className="text-xs text-gray-400 text-center mt-3">
              Manage your reservation from My Bookings
            </p>

            {/* Booked dates warning */}
            {bookedDates.length > 0 && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Unavailable Dates</p>
                <div className="space-y-1">
                  {bookedDates.map((bd, i) => (
                    <div key={i} className="text-xs text-gray-500 bg-red-50 px-2 py-1 rounded">
                      {new Date(bd.startDate).toLocaleDateString()} – {new Date(bd.endDate).toLocaleDateString()}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>}
      </div>
    </main>
  );
}
