import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { bookings } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { eq, and } from "drizzle-orm";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { id } = await params;
    const bookingId = parseInt(id);
    const { status } = await request.json();

    // Validate status transition
    const validStatuses = ["pending", "confirmed", "active", "completed", "cancelled"];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    // If customer, can only cancel their own bookings
    const conditions = [eq(bookings.id, bookingId)];
    if (session.role !== "admin") {
      conditions.push(eq(bookings.userId, session.userId));
      if (status !== "cancelled") {
        return NextResponse.json(
          { error: "Customers can only cancel bookings" },
          { status: 403 }
        );
      }
    }

    const [booking] = await db
      .update(bookings)
      .set({ status, updatedAt: new Date() })
      .where(and(...conditions))
      .returning();

    if (!booking) {
      return NextResponse.json(
        { error: "Booking not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ booking });
  } catch (error) {
    console.error("Booking update error:", error);
    return NextResponse.json(
      { error: "Failed to update booking" },
      { status: 500 }
    );
  }
}
