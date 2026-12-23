import { carUpdateSchema } from "@/lib/car-validation";
import { z } from "zod";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { cars, reviews, users, bookings } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { eq, and, not, lte, gte } from "drizzle-orm";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const carId = parseInt(id);

    const [car] = await db
      .select()
      .from(cars)
      .where(eq(cars.id, carId))
      .limit(1);

    if (!car || (!car.available && (await getSession())?.role !== "admin")) {
      return NextResponse.json({ error: "Car not found" }, { status: 404 });
    }

    // Get reviews
    const carReviews = await db
      .select({
        id: reviews.id,
        rating: reviews.rating,
        comment: reviews.comment,
        createdAt: reviews.createdAt,
        userName: users.firstName,
        userLastName: users.lastName,
      })
      .from(reviews)
      .innerJoin(users, eq(reviews.userId, users.id))
      .where(eq(reviews.carId, carId))
      .orderBy(reviews.createdAt);

    // Get booked dates (next 90 days)
    const today = new Date().toISOString().split("T")[0];
    const future = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0];

    const bookedDates = await db
      .select({
        startDate: bookings.startDate,
        endDate: bookings.endDate,
      })
      .from(bookings)
      .where(
        and(
          eq(bookings.carId, carId),
          not(eq(bookings.status, "cancelled")),
          gte(bookings.endDate, today),
          lte(bookings.startDate, future)
        )
      );

    return NextResponse.json({
      car,
      reviews: carReviews,
      bookedDates,
    });
  } catch (error) {
    console.error("Car fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch car" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { id } = await params;
    const carId = parseInt(id);
    if (!Number.isInteger(carId) || carId <= 0) return NextResponse.json({ error: "Invalid car ID" }, { status: 400 });
    const data = carUpdateSchema.parse(await request.json());
    const { features, images, ...fields } = data;
    const [car] = await db.update(cars).set({
      ...fields,
      ...(data.imageUrl !== undefined ? { imageUrl: data.imageUrl || null } : {}),
      ...(features !== undefined ? { features: JSON.stringify(features) } : {}),
      ...(images !== undefined ? { images: JSON.stringify(images) } : {}),
      updatedAt: new Date(),
    }).where(eq(cars.id, carId)).returning();
    if (!car) return NextResponse.json({ error: "Car not found" }, { status: 404 });

    return NextResponse.json({ car });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues.map(issue => `${issue.path.join(".")}: ${issue.message}`).join("; ") }, { status: 400 });
    }
    console.error("Car update error:", error);
    return NextResponse.json(
      { error: "Failed to update car" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { id } = await params;
    const carId = parseInt(id);

    await db.delete(cars).where(eq(cars.id, carId));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Car delete error:", error);
    return NextResponse.json(
      { error: "Failed to delete car" },
      { status: 500 }
    );
  }
}
