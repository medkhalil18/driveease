"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface Car {
  id: number;
  make: string;
  model: string;
  year: number;
  type: string;
  pricePerDay: string;
  imageUrl: string | null;
  location: string;
  avgRating: string | null;
  totalReviews: number;
  seats: number;
  transmission: string;
  fuel: string;
}

export default function HomeClient() {
  const [featuredCars, setFeaturedCars] = useState<Car[]>([]);
  const [seeded, setSeeded] = useState(false);
  const [location, setLocation] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const router = useRouter();

  useEffect(() => {
    // Seed DB then fetch featured cars
    fetch("/api/seed", { method: "POST" })
      .then(() => {
        setSeeded(true);
        return fetch("/api/cars?limit=4");
      })
      .then((res) => res.json())
      .then((data) => {
        if (data.cars) setFeaturedCars(data.cars.slice(0, 4));
      })
      .catch(() => {});
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (location) params.set("location", location);
    if (startDate) params.set("startDate", startDate);
    if (endDate) params.set("endDate", endDate);
    router.push(`/cars?${params.toString()}`);
  };

  const today = new Date().toISOString().split("T")[0];

  const carTypes = [
    { name: "Sedan", icon: "🚗", desc: "Comfortable daily drivers" },
    { name: "SUV", icon: "🚙", desc: "Space for the whole family" },
    { name: "Sports", icon: "🏎️", desc: "Feel the thrill" },
    { name: "Luxury", icon: "✨", desc: "Travel in style" },
    { name: "Compact", icon: "🚘", desc: "Budget-friendly options" },
    { name: "Electric", icon: "⚡", desc: "Eco-friendly rides" },
  ];

  return (
    <main>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-full h-full" style={{
            backgroundImage: "url('/images/hero-bg.jpg')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }} />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mb-6 animate-fade-in">
              Find Your Perfect
              <span className="text-accent-500"> Rental Car</span>
            </h1>
            <p className="text-lg sm:text-xl text-primary-100 mb-10 animate-fade-in">
              Choose from our premium fleet of vehicles. Easy booking, competitive prices, and exceptional service.
            </p>

            {/* Search Form */}
            <form
              onSubmit={handleSearch}
              className="bg-white rounded-2xl shadow-2xl p-4 sm:p-6 max-w-4xl mx-auto animate-slide-up"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="text-left">
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                    Location
                  </label>
                  <div className="relative">
                    <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <input
                      type="text"
                      placeholder="Enter city..."
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-lg text-gray-900 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>
                </div>
                <div className="text-left">
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                    Pick-up Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    min={today}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-gray-900 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
                <div className="text-left">
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                    Return Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    min={startDate || today}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-gray-900 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    type="submit"
                    className="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2.5 px-6 rounded-lg transition-all shadow-lg shadow-primary-600/25 hover:shadow-primary-600/40"
                  >
                    Search Cars
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>

        {/* Wave decoration */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 80h1440V30c-200 30-400 50-720 30C400 40 200 20 0 50v30z" fill="#f9fafb" />
          </svg>
        </div>
      </section>

      {/* Stats */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { value: "500+", label: "Cars Available", icon: "🚗" },
            { value: "10K+", label: "Happy Customers", icon: "😊" },
            { value: "50+", label: "Locations", icon: "📍" },
            { value: "24/7", label: "Support", icon: "💬" },
          ].map((stat) => (
            <div key={stat.label} className="text-center p-6 bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="text-3xl mb-2">{stat.icon}</div>
              <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
              <div className="text-sm text-gray-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Car Types */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-2">Browse by Category</h2>
        <p className="text-gray-500 text-center mb-10">Find the right vehicle for every occasion</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {carTypes.map((type) => (
            <Link
              key={type.name}
              href={`/cars?type=${type.name.toLowerCase()}`}
              className="group p-6 bg-white rounded-xl shadow-sm border border-gray-100 hover:border-primary-200 hover:shadow-md transition-all text-center"
            >
              <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">{type.icon}</div>
              <h3 className="font-semibold text-gray-900">{type.name}</h3>
              <p className="text-xs text-gray-500 mt-1">{type.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Cars */}
      <section className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">Featured Cars</h2>
              <p className="text-gray-500 mt-1">Popular vehicles from our fleet</p>
            </div>
            <Link
              href="/cars"
              className="hidden sm:inline-flex items-center gap-1 text-primary-600 hover:text-primary-700 font-medium"
            >
              View All
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>

          {featuredCars.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredCars.map((car) => (
                <Link
                  key={car.id}
                  href={`/cars/${car.id}`}
                  className="group bg-gray-50 rounded-xl overflow-hidden border border-gray-100 hover:shadow-lg transition-all"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={car.imageUrl || "/images/hero-bg.jpg"}
                      alt={`${car.make} ${car.model}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-3 left-3">
                      <span className="bg-white/90 backdrop-blur-sm text-xs font-semibold px-2.5 py-1 rounded-full text-gray-700 capitalize">
                        {car.type}
                      </span>
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 text-lg">
                      {car.make} {car.model}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">{car.year} • {car.location}</p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                      <span className="flex items-center gap-1">👤 {car.seats} seats</span>
                      <span className="flex items-center gap-1 capitalize">⚙️ {car.transmission}</span>
                      <span className="flex items-center gap-1 capitalize">⛽ {car.fuel}</span>
                    </div>
                    <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
                      <div className="flex items-center gap-1">
                        {car.avgRating && parseFloat(car.avgRating) > 0 ? (
                          <>
                            <span className="text-accent-500">★</span>
                            <span className="text-sm font-medium">{parseFloat(car.avgRating).toFixed(1)}</span>
                            <span className="text-xs text-gray-400">({car.totalReviews})</span>
                          </>
                        ) : (
                          <span className="text-xs text-gray-400">No reviews</span>
                        )}
                      </div>
                      <div>
                        <span className="text-lg font-bold text-primary-600">
                          ${parseFloat(car.pricePerDay).toFixed(0)}
                        </span>
                        <span className="text-xs text-gray-500">/day</span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-400">
              <div className="animate-pulse-slow">Loading featured cars...</div>
            </div>
          )}

          <div className="text-center mt-8 sm:hidden">
            <Link
              href="/cars"
              className="inline-flex items-center gap-1 text-primary-600 hover:text-primary-700 font-medium"
            >
              View All Cars →
            </Link>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-2">How It Works</h2>
        <p className="text-gray-500 text-center mb-12">Rent a car in 3 simple steps</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              step: "1",
              title: "Search & Choose",
              desc: "Browse our fleet by location, date, and car type. Compare prices and features.",
              icon: "🔍",
            },
            {
              step: "2",
              title: "Book & Pay",
              desc: "Select your dates, review the price, and confirm your booking securely.",
              icon: "💳",
            },
            {
              step: "3",
              title: "Pick Up & Drive",
              desc: "Collect your car at the designated location and enjoy your ride!",
              icon: "🚀",
            },
          ].map((item) => (
            <div key={item.step} className="text-center p-8 bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="w-16 h-16 bg-primary-50 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4">
                {item.icon}
              </div>
              <div className="inline-flex items-center justify-center w-6 h-6 bg-primary-600 text-white text-xs font-bold rounded-full mb-3">
                {item.step}
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{item.title}</h3>
              <p className="text-sm text-gray-500">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary-600 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Hit the Road?</h2>
          <p className="text-primary-100 text-lg mb-8">
            Sign up now and get 10% off your first booking with code <strong>WELCOME10</strong>
          </p>
          <div className="flex justify-center gap-4">
            <Link
              href="/register"
              className="bg-white text-primary-600 hover:bg-gray-100 font-semibold px-8 py-3 rounded-lg transition-colors shadow-lg"
            >
              Get Started Free
            </Link>
            <Link
              href="/cars"
              className="border-2 border-white/30 hover:bg-white/10 font-semibold px-8 py-3 rounded-lg transition-colors"
            >
              Browse Cars
            </Link>
          </div>
        </div>
      </section>

      {/* Test Credentials Banner */}
      <section className="bg-amber-50 border-t border-amber-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-sm">
            <span className="font-semibold text-amber-800">🔑 Demo Accounts:</span>
            <span className="text-amber-700">
              Admin: <code className="bg-amber-100 px-1.5 py-0.5 rounded">admin@carrental.com</code> / <code className="bg-amber-100 px-1.5 py-0.5 rounded">admin123</code>
            </span>
            <span className="text-amber-700">
              Customer: <code className="bg-amber-100 px-1.5 py-0.5 rounded">john@example.com</code> / <code className="bg-amber-100 px-1.5 py-0.5 rounded">user123</code>
            </span>
          </div>
        </div>
      </section>
    </main>
  );
}
