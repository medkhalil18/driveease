import { NextResponse } from "next/server";
import { db } from "@/db";
import { cars, bookings, users, reviews } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { eq, count, sum, and, gte, not } from "drizzle-orm";

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // Total cars
    const [carsCount] = await db
      .select({ count: count() })
      .from(cars);

    // Total bookings
    const [bookingsCount] = await db
      .select({ count: count() })
      .from(bookings);

    // Total revenue
    const [revenueResult] = await db
      .select({ total: sum(bookings.totalPrice) })
      .from(bookings)
      .where(not(eq(bookings.status, "cancelled")));

    // Total customers
    const [customersCount] = await db
      .select({ count: count() })
      .from(users)
      .where(eq(users.role, "customer"));

    // Active bookings
    const [activeBookings] = await db
      .select({ count: count() })
      .from(bookings)
      .where(
        and(
          not(eq(bookings.status, "cancelled")),
          not(eq(bookings.status, "completed"))
        )
      );

    // Total reviews
    const [reviewsCount] = await db
      .select({ count: count() })
      .from(reviews);

    // Recent bookings
    const recentBookings = await db
      .select({
        id: bookings.id,
        startDate: bookings.startDate,
        endDate: bookings.endDate,
        totalPrice: bookings.totalPrice,
        status: bookings.status,
        createdAt: bookings.createdAt,
        carMake: cars.make,
        carModel: cars.model,
        userFirstName: users.firstName,
        userLastName: users.lastName,
        userEmail: users.email,
      })
      .from(bookings)
      .innerJoin(cars, eq(bookings.carId, cars.id))
      .innerJoin(users, eq(bookings.userId, users.id))
      .orderBy(bookings.createdAt)
      .limit(10);

    return NextResponse.json({
      stats: {
        totalCars: carsCount.count,
        totalBookings: bookingsCount.count,
        totalRevenue: revenueResult.total || "0",
        totalCustomers: customersCount.count,
        activeBookings: activeBookings.count,
        totalReviews: reviewsCount.count,
      },
      recentBookings,
    });
  } catch (error) {
    console.error("Stats error:", error);
    return NextResponse.json(
      { error: "Failed to fetch stats" },
      { status: 500 }
    );
  }
}
