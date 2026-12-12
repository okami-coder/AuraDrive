# AURA DRIVE — Premium Luxury Car Rental Platform

AURA DRIVE is a premium, black-and-gold luxury car rental web platform built with a cinematic, automotive-inspired design. It includes a full customer-facing website, a booking flow, customer accounts, and an admin dashboard.

## Brand Direction
- **Aesthetic:** luxury automotive (Mercedes / Porsche / Bentley inspired)
- **Palette:** deep black (`#080808`), luxury black (`#111111`), charcoal (`#181818`), metallic gold (`#C6A15B`), champagne gold (`#D4B477`), soft white (`#F5F3EF`)
- **Typography:** Playfair Display (headings) + Manrope (UI/body)

## Features

### Customer-facing
- Cinematic homepage with hero, booking search panel, featured fleet, categories, "Why Aura Drive", services, experience section, testimonials, newsletter, and luxury footer
- Fleet catalog with filters (search, category, max daily price) and sorting
- Vehicle detail page with gallery, specifications, rental conditions, booking form, and similar vehicles
- Services, About, and Contact pages
- Registration & login
- Customer dashboard (overview, reservations, profile)

### Admin
- Dashboard stats (vehicles, active reservations, revenue, customers)
- Revenue overview chart (last 6 months)
- Reservation management with status updates
- Vehicle management (add / edit / delete)
- Customer list

### Backend (real, functional)
- Node.js + Express server
- REST API for vehicles, reservations, auth, contact, newsletter, stats, customers
- **Supabase-ready integration** (uses Supabase when env vars are configured)
- **Automatic in-memory fallback** when Supabase is not configured, so the full app runs locally out of the box

## Tech Stack
- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Backend:** Node.js, Express.js
- **Database/Auth:** Supabase (`@supabase/supabase-js`) with graceful fallback
- **Fonts:** Google Fonts (Playfair Display, Manrope)

## Project Structure
```text
AuraDrive/
├── public/
│   ├── css/
│   │   └── style.css          # Full design system + responsive styles
│   ├── js/
│   │   └── app.js             # Frontend app (API, UI, dashboards)
│   ├── index.html             # Homepage
│   ├── fleet.html             # Fleet catalog
│   ├── vehicle.html           # Vehicle details + booking
│   ├── about.html             # About
│   ├── services.html          # Services
│   ├── contact.html           # Contact
│   ├── login.html             # Sign in
│   ├── register.html          # Registration
│   ├── dashboard.html         # Customer dashboard
│   └── admin.html             # Admin dashboard
├── server/
│   └── index.js               # Express API + static serving + Supabase/fallback
├── .env.example               # Environment variable template
├── .gitignore
├── package.json
└── README.md
```

## Getting Started

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment (optional, for Supabase)
Copy `.env.example` to `.env` and fill in your Supabase credentials:
```env
PORT=3000
SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

> If Supabase is not configured, the app runs with a built-in in-memory store (seeded with a premium fleet and a demo admin account). This is ideal for local development and demos.

### 3. Run
```bash
npm start
```
Then open: `http://localhost:3000`

## Demo Credentials (fallback mode)
- **Admin:** `admin@auradrive.ma` / `admin123`
- **Client:** create a new account via the Register page

## Supabase Notes (for real persistence)
To use Supabase for real data, create the following tables (suggested schema):

- `vehicles` — id (uuid/text), brand, model, category, price_mad, transmission, fuel, seats, status, year, engine, power, acceleration, top_speed, drivetrain, color, image, gallery (json), description, featured (bool)
- `reservations` — id, vehicle_id, user_id, name, email, phone, pickup_location, pickup_date, pickup_time, return_date, return_time, notes, status, total_mad, days, created_at
- `contacts` — id, name, email, phone, subject, message, created_at
- `newsletter_subscribers` — id, email, created_at
- `profiles` — id (matches auth user), name, email, phone, role, created_at

The server will use Supabase automatically when `SUPABASE_URL` and a key are present.

## Notes
- Vehicle images use high-quality Unsplash photography (luxury automotive).
- The UI is fully responsive (desktop, laptop, tablet, mobile).
- All primary actions are functional (search, filter, booking submission, auth, dashboard, admin CRUD).

---
**AURA DRIVE — OWN THE ROAD. DEFINE THE EXPERIENCE.**
