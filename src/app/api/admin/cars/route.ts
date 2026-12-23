import { NextResponse } from "next/server";
import { db } from "@/db";
import { cars } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { desc } from "drizzle-orm";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Administrator access required" }, { status: 403 });
  }
  try {
    const fleet = await db.select().from(cars).orderBy(desc(cars.createdAt));
    return NextResponse.json({ cars: fleet });
  } catch (error) {
    console.error("Fleet fetch error:", error);
    return NextResponse.json({ error: "Unable to load the fleet. Please retry." }, { status: 500 });
  }
}
