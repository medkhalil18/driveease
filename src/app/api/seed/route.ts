import { NextResponse } from "next/server";
import { db } from "@/db";
import { users, cars, bookings, reviews, coupons } from "@/db/schema";
import { hashPassword } from "@/lib/auth";
import { eq } from "drizzle-orm";

export async function POST() {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    // Check if already seeded
    const existingUsers = await db.select().from(users).limit(1);
    if (existingUsers.length > 0) {
      return NextResponse.json({ message: "Database already seeded" });
    }

    const adminPassword = await hashPassword("admin123");
    const userPassword = await hashPassword("user123");

    // Create users
    const [admin] = await db
      .insert(users)
      .values({
        email: "admin@carrental.com",
        password: adminPassword,
        firstName: "Admin",
        lastName: "Manager",
        role: "admin",
        phone: "+1234567890",
        verified: true,
      })
      .returning();

    const [customer1] = await db
      .insert(users)
      .values({
        email: "john@example.com",
        password: userPassword,
        firstName: "John",
        lastName: "Doe",
        role: "customer",
        phone: "+1987654321",
        verified: true,
        driversLicense: "DL-123456",
      })
      .returning();

    const [customer2] = await db
      .insert(users)
      .values({
        email: "jane@example.com",
        password: userPassword,
        firstName: "Jane",
        lastName: "Smith",
        role: "customer",
        phone: "+1555666777",
        verified: true,
        driversLicense: "DL-789012",
      })
      .returning();

    // Create cars
    const carData = [
      {
        make: "Toyota",
        model: "Camry",
        year: 2024,
        type: "sedan" as const,
        transmission: "automatic" as const,
        fuel: "gasoline" as const,
        seats: 5,
        pricePerDay: "45.00",
        imageUrl: "https://images.pexels.com/photos/16288341/pexels-photo-16288341.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
        description: "The Toyota Camry is a reliable, fuel-efficient sedan perfect for daily commutes and long trips. Features modern safety tech and a comfortable interior.",
        features: JSON.stringify(["Bluetooth", "Backup Camera", "Cruise Control", "Apple CarPlay", "Lane Departure Warning"]),
        location: "Los Angeles, CA",
        color: "Silver",
        mileage: 12000,
        licensePlate: "ABC-1234",
      },
      {
        make: "Honda",
        model: "CR-V",
        year: 2024,
        type: "suv" as const,
        transmission: "automatic" as const,
        fuel: "gasoline" as const,
        seats: 5,
        pricePerDay: "65.00",
        imageUrl: "https://images.pexels.com/photos/17612417/pexels-photo-17612417.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
        description: "Spacious and versatile, the Honda CR-V offers ample cargo space and advanced safety features. Perfect for family road trips.",
        features: JSON.stringify(["AWD", "Sunroof", "Heated Seats", "Android Auto", "Adaptive Cruise Control"]),
        location: "Los Angeles, CA",
        color: "White",
        mileage: 8000,
        licensePlate: "DEF-5678",
      },
      {
        make: "BMW",
        model: "5 Series",
        year: 2024,
        type: "luxury" as const,
        transmission: "automatic" as const,
        fuel: "gasoline" as const,
        seats: 5,
        pricePerDay: "120.00",
        imageUrl: "https://images.pexels.com/photos/14764071/pexels-photo-14764071.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
        description: "Experience luxury driving at its finest. The BMW 5 Series combines performance, comfort, and cutting-edge technology.",
        features: JSON.stringify(["Leather Seats", "Navigation", "Premium Sound", "Parking Assist", "Ambient Lighting", "Head-Up Display"]),
        location: "New York, NY",
        color: "Black",
        mileage: 5000,
        licensePlate: "GHI-9012",
      },
      {
        make: "Ford",
        model: "Mustang",
        year: 2024,
        type: "sports" as const,
        transmission: "manual" as const,
        fuel: "gasoline" as const,
        seats: 4,
        pricePerDay: "95.00",
        imageUrl: "https://images.pexels.com/photos/37094847/pexels-photo-37094847.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
        description: "Feel the thrill of American muscle. The Ford Mustang delivers raw power and iconic styling for an unforgettable driving experience.",
        features: JSON.stringify(["V8 Engine", "Sport Mode", "Premium Audio", "Performance Brakes", "Racing Stripes"]),
        location: "Miami, FL",
        color: "Red",
        mileage: 15000,
        licensePlate: "JKL-3456",
      },
      {
        make: "Tesla",
        model: "Model 3",
        year: 2024,
        type: "sedan" as const,
        transmission: "automatic" as const,
        fuel: "electric" as const,
        seats: 5,
        pricePerDay: "85.00",
        imageUrl: "https://images.pexels.com/photos/18029637/pexels-photo-18029637.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
        description: "Go electric with the Tesla Model 3. Zero emissions, autopilot capability, and over-the-air updates make this the car of the future.",
        features: JSON.stringify(["Autopilot", "15-inch Touchscreen", "Glass Roof", "Supercharger Access", "Zero Emissions"]),
        location: "San Francisco, CA",
        color: "White",
        mileage: 3000,
        licensePlate: "MNO-7890",
      },
      {
        make: "Chevrolet",
        model: "Suburban",
        year: 2024,
        type: "suv" as const,
        transmission: "automatic" as const,
        fuel: "gasoline" as const,
        seats: 8,
        pricePerDay: "110.00",
        imageUrl: "https://images.pexels.com/photos/23319098/pexels-photo-23319098.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
        description: "The ultimate family SUV. The Chevrolet Suburban seats 8 comfortably with massive cargo space for any adventure.",
        features: JSON.stringify(["Third Row Seating", "4WD", "Towing Package", "Rear Entertainment", "Power Liftgate"]),
        location: "Chicago, IL",
        color: "Gray",
        mileage: 20000,
        licensePlate: "PQR-1234",
      },
      {
        make: "Mercedes-Benz",
        model: "C-Class",
        year: 2024,
        type: "luxury" as const,
        transmission: "automatic" as const,
        fuel: "hybrid" as const,
        seats: 5,
        pricePerDay: "130.00",
        imageUrl: "https://images.pexels.com/photos/18029642/pexels-photo-18029642.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
        description: "Mercedes-Benz C-Class combines hybrid efficiency with premium luxury. Elegant design meets advanced technology.",
        features: JSON.stringify(["MBUX Infotainment", "Burmester Sound", "64-Color Ambient Lighting", "Wireless Charging", "Digital Cockpit"]),
        location: "New York, NY",
        color: "Navy Blue",
        mileage: 7000,
        licensePlate: "STU-5678",
      },
      {
        make: "Toyota",
        model: "Corolla",
        year: 2024,
        type: "compact" as const,
        transmission: "automatic" as const,
        fuel: "gasoline" as const,
        seats: 5,
        pricePerDay: "35.00",
        imageUrl: "https://images.pexels.com/photos/4257579/pexels-photo-4257579.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
        description: "The world's best-selling car for a reason. The Toyota Corolla offers excellent fuel economy and reliability at an affordable price.",
        features: JSON.stringify(["Toyota Safety Sense", "Apple CarPlay", "Fuel Efficient", "Compact Size", "USB Ports"]),
        location: "Los Angeles, CA",
        color: "Red",
        mileage: 18000,
        licensePlate: "VWX-9012",
      },
    ];

    const insertedCars = await db.insert(cars).values(carData).returning();

    // Create bookings
    const today = new Date();
    const formatD = (d: Date) => d.toISOString().split("T")[0];

    const b1Start = new Date(today);
    b1Start.setDate(b1Start.getDate() + 2);
    const b1End = new Date(b1Start);
    b1End.setDate(b1End.getDate() + 3);

    const b2Start = new Date(today);
    b2Start.setDate(b2Start.getDate() - 5);
    const b2End = new Date(b2Start);
    b2End.setDate(b2End.getDate() + 3);

    await db.insert(bookings).values([
      {
        userId: customer1.id,
        carId: insertedCars[0].id,
        startDate: formatD(b1Start),
        endDate: formatD(b1End),
        totalPrice: "135.00",
        status: "confirmed",
        pickupLocation: "Los Angeles, CA",
        dropoffLocation: "Los Angeles, CA",
      },
      {
        userId: customer2.id,
        carId: insertedCars[2].id,
        startDate: formatD(b2Start),
        endDate: formatD(b2End),
        totalPrice: "360.00",
        status: "completed",
        pickupLocation: "New York, NY",
        dropoffLocation: "New York, NY",
      },
      {
        userId: customer1.id,
        carId: insertedCars[3].id,
        startDate: formatD(b2Start),
        endDate: formatD(b2End),
        totalPrice: "285.00",
        status: "completed",
        pickupLocation: "Miami, FL",
        dropoffLocation: "Miami, FL",
      },
    ]);

    // Get completed bookings for reviews
    const completedBookings = await db
      .select()
      .from(bookings)
      .where(eq(bookings.status, "completed"));

    // Add reviews for completed bookings
    if (completedBookings.length >= 2) {
      await db.insert(reviews).values([
        {
          userId: customer2.id,
          carId: insertedCars[2].id,
          bookingId: completedBookings[0].id,
          rating: 5,
          comment: "Amazing luxury car! The BMW 5 Series was spotless and drove like a dream. Highly recommended!",
        },
        {
          userId: customer1.id,
          carId: insertedCars[3].id,
          bookingId: completedBookings[1].id,
          rating: 4,
          comment: "Great sports car experience. The Mustang was a blast to drive. Only minor issue was the fuel consumption.",
        },
      ]);

      // Update car ratings
      await db.update(cars).set({ avgRating: "5.00", totalReviews: 1 }).where(eq(cars.id, insertedCars[2].id));
      await db.update(cars).set({ avgRating: "4.00", totalReviews: 1 }).where(eq(cars.id, insertedCars[3].id));
    }

    // Create coupons
    await db.insert(coupons).values([
      {
        code: "WELCOME10",
        discountPercent: 10,
        maxUses: 100,
        active: true,
      },
      {
        code: "SAVE20",
        discountAmount: "20.00",
        minBookingAmount: "100.00",
        maxUses: 50,
        active: true,
      },
    ]);

    return NextResponse.json({
      message: "Database seeded successfully",
      data: {
        users: 3,
        cars: insertedCars.length,
        bookings: 3,
        reviews: 2,
        coupons: 2,
      },
    });
  } catch (error) {
    console.error("Seed error:", error);
    return NextResponse.json(
      { error: "Failed to seed database" },
      { status: 500 }
    );
  }
}
