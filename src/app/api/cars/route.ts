import { carSchema, fuelTypes } from "@/lib/car-validation";
import { z } from "zod";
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
    const fuel = searchParams.get("fuel");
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

    if (fuel) {
      if (!fuelTypes.includes(fuel as typeof fuelTypes[number])) return NextResponse.json({ error: "Invalid fuel filter" }, { status: 400 });
      conditions.push(eq(cars.fuel, fuel as typeof fuelTypes[number]));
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

    const data = carSchema.parse(await request.json());
    const [car] = await db.insert(cars).values({
      ...data,
      imageUrl: data.imageUrl || null,
      features: JSON.stringify(data.features ?? []),
      images: JSON.stringify(data.images ?? []),
    }).returning();

    return NextResponse.json({ car }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues.map(issue => `${issue.path.join(".")}: ${issue.message}`).join("; ") }, { status: 400 });
    }
    console.error("Car create error:", error);
    return NextResponse.json(
      { error: "Failed to create car" },
      { status: 500 }
    );
  }
}
