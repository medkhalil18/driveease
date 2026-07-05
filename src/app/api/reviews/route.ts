import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { reviews, cars, bookings } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { eq, and, avg, count } from "drizzle-orm";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { carId, bookingId, rating, comment } = await request.json();

    if (!carId || !bookingId || !rating) {
      return NextResponse.json(
        { error: "Car ID, booking ID, and rating are required" },
        { status: 400 }
      );
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Rating must be between 1 and 5" },
        { status: 400 }
      );
    }

    // Verify booking belongs to user and is completed
    const [booking] = await db
      .select()
      .from(bookings)
      .where(
        and(
          eq(bookings.id, bookingId),
          eq(bookings.userId, session.userId),
          eq(bookings.carId, carId)
        )
      )
      .limit(1);

    if (!booking) {
      return NextResponse.json(
        { error: "Invalid booking" },
        { status: 400 }
      );
    }

    // Check if already reviewed
    const existing = await db
      .select()
      .from(reviews)
      .where(
        and(
          eq(reviews.bookingId, bookingId),
          eq(reviews.userId, session.userId)
        )
      )
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json(
        { error: "You have already reviewed this booking" },
        { status: 400 }
      );
    }

    const [review] = await db
      .insert(reviews)
      .values({
        userId: session.userId,
        carId,
        bookingId,
        rating,
        comment: comment || null,
      })
      .returning();

    // Update car average rating
    const [stats] = await db
      .select({
        avgRating: avg(reviews.rating),
        totalReviews: count(reviews.id),
      })
      .from(reviews)
      .where(eq(reviews.carId, carId));

    await db
      .update(cars)
      .set({
        avgRating: stats.avgRating ? parseFloat(stats.avgRating).toFixed(2) : "0",
        totalReviews: Number(stats.totalReviews),
        updatedAt: new Date(),
      })
      .where(eq(cars.id, carId));

    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    console.error("Review create error:", error);
    return NextResponse.json(
      { error: "Failed to create review" },
      { status: 500 }
    );
  }
}
