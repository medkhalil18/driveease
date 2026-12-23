# DriveEase - Car Rental Platform

A full-stack car rental web application built with Next.js, PostgreSQL, and Drizzle ORM.

![DriveEase Screenshot](public/images/hero-bg.jpg)

## Features

### Customer Features
- 🔐 User authentication (signup/login)
- 🚗 Browse cars by location, type, price, and date availability
- 📅 Book cars with date selection
- 🏷️ Apply discount coupons
- 📋 View and manage bookings
- ⭐ Leave reviews for completed rentals
- 📱 Fully responsive design

### Admin Features
- 📊 Dashboard with revenue stats and analytics
- 🚙 Add/edit/remove cars from fleet
- 📝 Manage all bookings (approve, cancel, complete)
- 🎫 Create and manage discount coupons
- 👥 View customer data

## Tech Stack

- **Frontend**: Next.js 16 (App Router), React 19, Tailwind CSS 4
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: JWT-based with HTTP-only cookies
- **Deployment**: Vercel + Supabase

## Getting Started

### Prerequisites

- Node.js 18+ 
- PostgreSQL database (local or Supabase)
- npm or yarn

### Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/driveease.git
   cd driveease
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your database URL:
   ```
   DATABASE_URL=postgresql://user:password@localhost:5432/driveease
   JWT_SECRET=your-super-secret-jwt-key-here
   ```

4. **Push database schema**
   ```bash
   npx drizzle-kit push
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Seed the database** (optional)
   
   Seed manually in development (the seed endpoint is disabled outside development):
   ```bash
   curl -X POST http://localhost:3000/api/seed
   ```

7. Open [http://localhost:3000](http://localhost:3000)

### Demo Accounts

After seeding, you can use these accounts:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@carrental.com | admin123 |
| Customer | john@example.com | user123 |
| Customer | jane@example.com | user123 |

## Deployment

### Deploy to Vercel + Supabase

#### 1. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **Settings** → **Database** → **Connection string**
3. Copy the **URI** connection string (use "Transaction" mode for serverless)
4. It will look like: `postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres`

#### 2. Push to GitHub

```bash
# Initialize git (if not already)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - DriveEase car rental app"

# Add your GitHub repo as remote
git remote add origin https://github.com/yourusername/driveease.git

# Push
git push -u origin main
```

#### 3. Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in with GitHub
2. Click **"New Project"**
3. Import your `driveease` repository
4. Add environment variables:
   - `DATABASE_URL` = Your Supabase connection string
   - `JWT_SECRET` = A random secure string (use `openssl rand -base64 32`)
5. Click **Deploy**

#### 4. Push Database Schema to Supabase

Vercel runs `npm run db:migrate` before building the app. Committed Drizzle migrations create the schema without demo users. For local development, you can also push the schema:

```bash
# Set your Supabase DATABASE_URL locally
export DATABASE_URL="postgresql://postgres.[ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres"

# Push schema
npx drizzle-kit push
```

Or run it via Vercel CLI:
```bash
vercel env pull .env.local
npx drizzle-kit push
```

#### 5. Seed Production Database

The public seed endpoint is disabled in production. Create your production administrator and fleet through a controlled database setup; do not use the demo accounts.

## Project Structure

```
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/                # API Routes
│   │   │   ├── auth/           # Authentication endpoints
│   │   │   ├── cars/           # Car CRUD operations
│   │   │   ├── bookings/       # Booking management
│   │   │   ├── reviews/        # Review submissions
│   │   │   ├── coupons/        # Coupon management
│   │   │   └── admin/          # Admin statistics
│   │   ├── admin/              # Admin dashboard page
│   │   ├── bookings/           # User bookings page
│   │   ├── cars/               # Car listing & details
│   │   ├── login/              # Login page
│   │   ├── register/           # Registration page
│   │   └── page.tsx            # Homepage
│   ├── components/             # React components
│   ├── db/                     # Database schema & connection
│   └── lib/                    # Utilities & auth helpers
├── public/                     # Static assets
├── drizzle.config.json         # Drizzle ORM config
└── package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Cars
- `GET /api/cars` - List all cars (with filters)
- `GET /api/cars/[id]` - Get car details
- `POST /api/cars` - Add new car (admin)
- `PUT /api/cars/[id]` - Update car (admin)
- `DELETE /api/cars/[id]` - Delete car (admin)

### Bookings
- `GET /api/bookings` - List user's bookings
- `POST /api/bookings` - Create booking
- `PATCH /api/bookings/[id]` - Update booking status

### Reviews
- `POST /api/reviews` - Submit review

### Coupons
- `GET /api/coupons` - List coupons (admin)
- `POST /api/coupons` - Create coupon (admin)
- `POST /api/coupons/validate` - Validate coupon code

### Admin
- `GET /api/admin/stats` - Dashboard statistics

## Database Schema

- **users** - User accounts with roles (customer/admin)
- **cars** - Vehicle inventory with specs and pricing
- **bookings** - Rental reservations
- **reviews** - Customer reviews for cars
- **coupons** - Discount codes

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `JWT_SECRET` | Secret key for JWT tokens | Yes (defaults to fallback in dev) |

## Scripts

```bash
npm run dev       # Start development server
npm run build     # Build for production
npm run start     # Start production server
npm run lint      # Run ESLint
npm run typecheck # Run TypeScript checks
```

## License

MIT License - feel free to use this project for learning or commercial purposes.

## Contributing

Contributions are welcome! Please open an issue or submit a pull request.
