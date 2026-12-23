import { z } from "zod";

export const carTypes = ["sedan", "suv", "sports", "luxury", "compact", "van", "truck", "convertible"] as const;
export const fuelTypes = ["gasoline", "diesel", "electric", "hybrid"] as const;
const optionalText = (max: number) => z.string().trim().max(max).nullable().optional();
const imageUrl = z.string().trim().url().refine(value => /^https?:\/\//i.test(value), "Use an HTTP or HTTPS image URL").or(z.literal(""));
const price = z.union([z.number(), z.string().regex(/^\d+(\.\d{1,2})?$/, "Enter a price with up to two decimal places")])
  .transform(Number).pipe(z.number().positive().max(99999999.99).refine(value => Number(value.toFixed(2)) === value, "Use up to two decimal places")).transform(value => value.toFixed(2));

export const carSchema = z.object({
  make: z.string().trim().min(1).max(100),
  model: z.string().trim().min(1).max(100),
  year: z.number().int().min(1886).max(new Date().getFullYear() + 2),
  type: z.enum(carTypes),
  transmission: z.enum(["automatic", "manual"]),
  fuel: z.enum(fuelTypes),
  seats: z.number().int().min(1).max(50),
  pricePerDay: price,
  imageUrl: imageUrl.nullable().optional(),
  images: z.array(imageUrl).max(20).optional(),
  description: optionalText(5000),
  features: z.array(z.string().trim().min(1).max(200)).max(50).optional(),
  location: z.string().trim().min(1).max(255),
  available: z.boolean().optional(),
  color: optionalText(50),
  mileage: z.number().int().min(0).nullable().optional(),
  licensePlate: optionalText(20),
  latitude: z.union([z.number(), z.string()]).transform(Number).pipe(z.number().min(-90).max(90)).transform(String).nullable().optional(),
  longitude: z.union([z.number(), z.string()]).transform(Number).pipe(z.number().min(-180).max(180)).transform(String).nullable().optional(),
});

export const carUpdateSchema = carSchema.partial().refine(data => Object.keys(data).length > 0, "Provide at least one car field");
