import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { coupons } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { eq, and } from "drizzle-orm";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { code, bookingAmount } = await request.json();

    const [coupon] = await db
      .select()
      .from(coupons)
      .where(
        and(eq(coupons.code, code.toUpperCase()), eq(coupons.active, true))
      )
      .limit(1);

    if (!coupon) {
      return NextResponse.json({ error: "Invalid coupon code" }, { status: 400 });
    }

    const now = new Date();
    if (coupon.expiresAt && coupon.expiresAt <= now) {
      return NextResponse.json({ error: "Coupon has expired" }, { status: 400 });
    }

    if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
      return NextResponse.json({ error: "Coupon usage limit reached" }, { status: 400 });
    }

    if (coupon.minBookingAmount && bookingAmount < parseFloat(coupon.minBookingAmount)) {
      return NextResponse.json(
        { error: `Minimum booking amount is $${coupon.minBookingAmount}` },
        { status: 400 }
      );
    }

    let discount = 0;
    if (coupon.discountPercent) {
      discount = bookingAmount * (coupon.discountPercent / 100);
    } else if (coupon.discountAmount) {
      discount = parseFloat(coupon.discountAmount);
    }

    return NextResponse.json({
      valid: true,
      discount: Math.min(discount, bookingAmount),
      coupon: {
        code: coupon.code,
        discountPercent: coupon.discountPercent,
        discountAmount: coupon.discountAmount,
      },
    });
  } catch (error) {
    console.error("Coupon validate error:", error);
    return NextResponse.json(
      { error: "Failed to validate coupon" },
      { status: 500 }
    );
  }
}
