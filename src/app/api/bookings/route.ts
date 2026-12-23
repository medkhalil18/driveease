import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { bookings, cars, coupons, users } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { eq, and, not, lte, gte, desc } from "drizzle-orm";
import { daysBetween } from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    const conditions = [];

    if (session.role !== "admin") {
      conditions.push(eq(bookings.userId, session.userId));
    }

    if (status) {
      conditions.push(eq(bookings.status, status as "pending" | "confirmed" | "active" | "completed" | "cancelled"));
    }

    const result = await db
      .select({
        id: bookings.id,
        startDate: bookings.startDate,
        endDate: bookings.endDate,
        totalPrice: bookings.totalPrice,
        status: bookings.status,
        pickupLocation: bookings.pickupLocation,
        dropoffLocation: bookings.dropoffLocation,
        notes: bookings.notes,
        couponCode: bookings.couponCode,
        discountAmount: bookings.discountAmount,
        createdAt: bookings.createdAt,
        carId: cars.id,
        carMake: cars.make,
        carModel: cars.model,
        carYear: cars.year,
        carType: cars.type,
        carImageUrl: cars.imageUrl,
        carPricePerDay: cars.pricePerDay,
        userId: bookings.userId,
        ...(session.role === "admin" ? {
          userFirstName: users.firstName,
          userLastName: users.lastName,
          userEmail: users.email,
        } : {}),
      })
      .from(bookings)
      .innerJoin(cars, eq(bookings.carId, cars.id))
      .innerJoin(users, eq(bookings.userId, users.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(bookings.createdAt));

    return NextResponse.json({ bookings: result });
  } catch (error) {
    console.error("Bookings fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch bookings" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    if (session.role === "admin") {
      return NextResponse.json({ error: "Reservations are for customer accounts. Manage bookings in the admin dashboard." }, { status: 403 });
    }

    const body = await request.json();
    const { carId, startDate, endDate, pickupLocation, dropoffLocation, notes, couponCode } = body;

    if (!carId || !startDate || !endDate) {
      return NextResponse.json(
        { error: "Car ID, start date, and end date are required" },
        { status: 400 }
      );
    }

    // Check car exists
    const [car] = await db
      .select()
      .from(cars)
      .where(eq(cars.id, carId))
      .limit(1);

    if (!car || !car.available) {
      return NextResponse.json(
        { error: "Car not available" },
        { status: 400 }
      );
    }

    // Check for overlapping bookings
    const overlapping = await db
      .select()
      .from(bookings)
      .where(
        and(
          eq(bookings.carId, carId),
          not(eq(bookings.status, "cancelled")),
          lte(bookings.startDate, endDate),
          gte(bookings.endDate, startDate)
        )
      );

    if (overlapping.length > 0) {
      return NextResponse.json(
        { error: "Car is not available for the selected dates" },
        { status: 400 }
      );
    }

    // Calculate price
    const days = daysBetween(startDate, endDate);
    if (days <= 0) {
      return NextResponse.json(
        { error: "End date must be after start date" },
        { status: 400 }
      );
    }

    let totalPrice = days * parseFloat(car.pricePerDay);
    let discountAmount = 0;

    // Apply coupon if provided
    if (couponCode) {
      const [coupon] = await db
        .select()
        .from(coupons)
        .where(
          and(
            eq(coupons.code, couponCode.toUpperCase()),
            eq(coupons.active, true)
          )
        )
        .limit(1);

      if (coupon) {
        const now = new Date();
        const notExpired = !coupon.expiresAt || coupon.expiresAt > now;
        const hasUses = !coupon.maxUses || coupon.usedCount < coupon.maxUses;
        const meetsMin = !coupon.minBookingAmount || totalPrice >= parseFloat(coupon.minBookingAmount);

        if (notExpired && hasUses && meetsMin) {
          if (coupon.discountPercent) {
            discountAmount = totalPrice * (coupon.discountPercent / 100);
          } else if (coupon.discountAmount) {
            discountAmount = parseFloat(coupon.discountAmount);
          }
          totalPrice = Math.max(0, totalPrice - discountAmount);

          // Update coupon usage
          await db
            .update(coupons)
            .set({ usedCount: coupon.usedCount + 1 })
            .where(eq(coupons.id, coupon.id));
        }
      }
    }

    const [booking] = await db
      .insert(bookings)
      .values({
        userId: session.userId,
        carId,
        startDate,
        endDate,
        totalPrice: totalPrice.toFixed(2),
        status: "confirmed",
        pickupLocation: pickupLocation || car.location,
        dropoffLocation: dropoffLocation || car.location,
        notes: notes || null,
        couponCode: couponCode ? couponCode.toUpperCase() : null,
        discountAmount: discountAmount.toFixed(2),
      })
      .returning();

    return NextResponse.json({ booking }, { status: 201 });
  } catch (error) {
    console.error("Booking create error:", error);
    return NextResponse.json(
      { error: "Failed to create booking" },
      { status: 500 }
    );
  }
}
