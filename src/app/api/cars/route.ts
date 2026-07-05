import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { cars, bookings } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { eq, and, gte, lte, ilike, or, not, sql } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const location = searchParams.get("location");
    const type = searchParams.get("type");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const seats = searchParams.get("seats");
    const search = searchParams.get("search");

    const conditions = [eq(cars.available, true)];

    if (location) {
      conditions.push(ilike(cars.location, `%${location}%`));
    }

    if (type) {
      conditions.push(eq(cars.type, type as "sedan" | "suv" | "sports" | "luxury" | "compact" | "van" | "truck" | "convertible"));
    }

    if (minPrice) {
      conditions.push(gte(cars.pricePerDay, minPrice));
    }

    if (maxPrice) {
      conditions.push(lte(cars.pricePerDay, maxPrice));
    }

    if (seats) {
      conditions.push(gte(cars.seats, parseInt(seats)));
    }

    if (search) {
      conditions.push(
        or(
          ilike(cars.make, `%${search}%`),
          ilike(cars.model, `%${search}%`)
        )!
      );
    }

    let result = await db
      .select()
      .from(cars)
      .where(and(...conditions))
      .orderBy(cars.createdAt);

    // Filter out cars with overlapping bookings
    if (startDate && endDate) {
      const overlapping = await db
        .select({ carId: bookings.carId })
        .from(bookings)
        .where(
          and(
            not(eq(bookings.status, "cancelled")),
            lte(bookings.startDate, endDate),
            gte(bookings.endDate, startDate)
          )
        );

      const bookedCarIds = new Set(overlapping.map((b) => b.carId));
      result = result.filter((car) => !bookedCarIds.has(car.id));
    }

    return NextResponse.json({ cars: result });
  } catch (error) {
    console.error("Cars fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch cars" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await request.json();

    const [car] = await db
      .insert(cars)
      .values({
        make: body.make,
        model: body.model,
        year: body.year,
        type: body.type,
        transmission: body.transmission || "automatic",
        fuel: body.fuel || "gasoline",
        seats: body.seats || 5,
        pricePerDay: body.pricePerDay,
        imageUrl: body.imageUrl || null,
        images: body.images ? JSON.stringify(body.images) : null,
        description: body.description || null,
        features: body.features ? JSON.stringify(body.features) : null,
        location: body.location,
        latitude: body.latitude || null,
        longitude: body.longitude || null,
        color: body.color || null,
        mileage: body.mileage || null,
        licensePlate: body.licensePlate || null,
      })
      .returning();

    return NextResponse.json({ car }, { status: 201 });
  } catch (error) {
    console.error("Car create error:", error);
    return NextResponse.json(
      { error: "Failed to create car" },
      { status: 500 }
    );
  }
}
