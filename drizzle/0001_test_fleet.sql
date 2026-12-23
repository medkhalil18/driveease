-- Sample vehicles for testing; no demo users or credentials.
INSERT INTO "cars" ("make", "model", "year", "type", "transmission", "fuel", "seats", "price_per_day", "image_url", "description", "features", "location", "color", "mileage", "license_plate")
SELECT 'Toyota', 'Camry', 2024, 'sedan', 'automatic', 'gasoline', 5, '45.00', 'https://images.pexels.com/photos/16288341/pexels-photo-16288341.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200', 'The Toyota Camry is a reliable, fuel-efficient sedan perfect for daily commutes and long trips. Features modern safety tech and a comfortable interior.', '["Bluetooth","Backup Camera","Cruise Control","Apple CarPlay","Lane Departure Warning"]', 'Los Angeles, CA', 'Silver', 12000, 'ABC-1234'
WHERE NOT EXISTS (SELECT 1 FROM "cars" WHERE "license_plate" = 'ABC-1234');
--> statement-breakpoint
INSERT INTO "cars" ("make", "model", "year", "type", "transmission", "fuel", "seats", "price_per_day", "image_url", "description", "features", "location", "color", "mileage", "license_plate")
SELECT 'Honda', 'CR-V', 2024, 'suv', 'automatic', 'gasoline', 5, '65.00', 'https://images.pexels.com/photos/17612417/pexels-photo-17612417.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200', 'Spacious and versatile, the Honda CR-V offers ample cargo space and advanced safety features. Perfect for family road trips.', '["AWD","Sunroof","Heated Seats","Android Auto","Adaptive Cruise Control"]', 'Los Angeles, CA', 'White', 8000, 'DEF-5678'
WHERE NOT EXISTS (SELECT 1 FROM "cars" WHERE "license_plate" = 'DEF-5678');
--> statement-breakpoint
INSERT INTO "cars" ("make", "model", "year", "type", "transmission", "fuel", "seats", "price_per_day", "image_url", "description", "features", "location", "color", "mileage", "license_plate")
SELECT 'BMW', '5 Series', 2024, 'luxury', 'automatic', 'gasoline', 5, '120.00', 'https://images.pexels.com/photos/14764071/pexels-photo-14764071.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200', 'Experience luxury driving at its finest. The BMW 5 Series combines performance, comfort, and cutting-edge technology.', '["Leather Seats","Navigation","Premium Sound","Parking Assist","Ambient Lighting","Head-Up Display"]', 'New York, NY', 'Black', 5000, 'GHI-9012'
WHERE NOT EXISTS (SELECT 1 FROM "cars" WHERE "license_plate" = 'GHI-9012');
--> statement-breakpoint
INSERT INTO "cars" ("make", "model", "year", "type", "transmission", "fuel", "seats", "price_per_day", "image_url", "description", "features", "location", "color", "mileage", "license_plate")
SELECT 'Ford', 'Mustang', 2024, 'sports', 'manual', 'gasoline', 4, '95.00', 'https://images.pexels.com/photos/37094847/pexels-photo-37094847.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200', 'Feel the thrill of American muscle. The Ford Mustang delivers raw power and iconic styling for an unforgettable driving experience.', '["V8 Engine","Sport Mode","Premium Audio","Performance Brakes","Racing Stripes"]', 'Miami, FL', 'Red', 15000, 'JKL-3456'
WHERE NOT EXISTS (SELECT 1 FROM "cars" WHERE "license_plate" = 'JKL-3456');
--> statement-breakpoint
INSERT INTO "cars" ("make", "model", "year", "type", "transmission", "fuel", "seats", "price_per_day", "image_url", "description", "features", "location", "color", "mileage", "license_plate")
SELECT 'Tesla', 'Model 3', 2024, 'sedan', 'automatic', 'electric', 5, '85.00', 'https://images.pexels.com/photos/18029637/pexels-photo-18029637.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200', 'Go electric with the Tesla Model 3. Zero emissions, autopilot capability, and over-the-air updates make this the car of the future.', '["Autopilot","15-inch Touchscreen","Glass Roof","Supercharger Access","Zero Emissions"]', 'San Francisco, CA', 'White', 3000, 'MNO-7890'
WHERE NOT EXISTS (SELECT 1 FROM "cars" WHERE "license_plate" = 'MNO-7890');
--> statement-breakpoint
INSERT INTO "cars" ("make", "model", "year", "type", "transmission", "fuel", "seats", "price_per_day", "image_url", "description", "features", "location", "color", "mileage", "license_plate")
SELECT 'Chevrolet', 'Suburban', 2024, 'suv', 'automatic', 'gasoline', 8, '110.00', 'https://images.pexels.com/photos/23319098/pexels-photo-23319098.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200', 'The ultimate family SUV. The Chevrolet Suburban seats 8 comfortably with massive cargo space for any adventure.', '["Third Row Seating","4WD","Towing Package","Rear Entertainment","Power Liftgate"]', 'Chicago, IL', 'Gray', 20000, 'PQR-1234'
WHERE NOT EXISTS (SELECT 1 FROM "cars" WHERE "license_plate" = 'PQR-1234');
--> statement-breakpoint
INSERT INTO "cars" ("make", "model", "year", "type", "transmission", "fuel", "seats", "price_per_day", "image_url", "description", "features", "location", "color", "mileage", "license_plate")
SELECT 'Mercedes-Benz', 'C-Class', 2024, 'luxury', 'automatic', 'hybrid', 5, '130.00', 'https://images.pexels.com/photos/18029642/pexels-photo-18029642.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200', 'Mercedes-Benz C-Class combines hybrid efficiency with premium luxury. Elegant design meets advanced technology.', '["MBUX Infotainment","Burmester Sound","64-Color Ambient Lighting","Wireless Charging","Digital Cockpit"]', 'New York, NY', 'Navy Blue', 7000, 'STU-5678'
WHERE NOT EXISTS (SELECT 1 FROM "cars" WHERE "license_plate" = 'STU-5678');
--> statement-breakpoint
INSERT INTO "cars" ("make", "model", "year", "type", "transmission", "fuel", "seats", "price_per_day", "image_url", "description", "features", "location", "color", "mileage", "license_plate")
SELECT 'Toyota', 'Corolla', 2024, 'compact', 'automatic', 'gasoline', 5, '35.00', 'https://images.pexels.com/photos/4257579/pexels-photo-4257579.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200', 'The world''s best-selling car for a reason. The Toyota Corolla offers excellent fuel economy and reliability at an affordable price.', '["Toyota Safety Sense","Apple CarPlay","Fuel Efficient","Compact Size","USB Ports"]', 'Los Angeles, CA', 'Red', 18000, 'VWX-9012'
WHERE NOT EXISTS (SELECT 1 FROM "cars" WHERE "license_plate" = 'VWX-9012');
