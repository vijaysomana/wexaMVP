# StockFlow MVP

A production-style multi-tenant inventory management SaaS application built with Next.js 15, Prisma, and PostgreSQL.

## Features

- **Multi-tenant Architecture**: Each organization has isolated data
- **Authentication**: JWT-based signup and login
- **Dashboard**: Overview of inventory stats and low-stock alerts
- **Product Management**: Create, read, update, and delete products
- **Search**: Filter products by name or SKU
- **Low Stock Tracking**: Configurable thresholds per product or organization-wide default
- **Settings**: Customize organization-wide low stock threshold

## Tech Stack

- **Next.js 15** (App Router)
- **TypeScript**
- **Tailwind CSS v4**
- **Prisma ORM**
- **PostgreSQL**
- **JWT Authentication**
- **React Hook Form + Zod**
- **Lucide React Icons**

## Prerequisites

- Node.js 18+ 
- PostgreSQL database
- npm, yarn, pnpm, or bun

## Setup Instructions

### 1. Install Dependencies

```bash
cd wexamvp
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and update with your database credentials:

```bash
cp ../.env.example .env
```

Update the `.env` file:
```
DATABASE_URL="postgresql://user:password@localhost:5432/stockflow?schema=public"
JWT_SECRET="your-secure-random-string"
```

### 3. Set Up Database

Generate Prisma client and run migrations:

```bash
npx prisma generate
npx prisma migrate dev --name init
```

### 4. Seed Database (Optional)

Populate the database with sample data:

```bash
npx tsx prisma/seed.ts
```

This creates:
- Organization: "Demo Organization"
- User: `demo@example.com` with password `password123`
- 5 sample products

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Demo Credentials

After seeding, you can login with:
- **Email**: demo@example.com
- **Password**: password123

Or create a new account via the signup page.

## Project Structure

```
wexamvp/
├── app/                    # Next.js app directory
│   ├── dashboard/         # Dashboard page
│   ├── login/             # Login page
│   ├── signup/            # Signup page
│   ├── products/          # Product pages
│   └── settings/          # Settings page
├── actions/               # Server actions
│   ├── auth.ts           # Authentication actions
│   ├── products.ts       # Product CRUD actions
│   └── settings.ts       # Settings actions
├── components/            # React components
│   ├── ui/               # UI components
│   ├── sidebar.tsx       # Sidebar navigation
│   └── dashboard-layout.tsx
├── lib/                   # Utilities
│   ├── prisma.ts         # Prisma client
│   └── auth.ts           # Auth utilities
├── types/                 # TypeScript types
└── prisma/               # Prisma schema and seed
```

## Database Schema

- **Organization**: Multi-tenant container
- **User**: Belongs to one organization
- **Product**: Inventory items scoped by organization
- **Settings**: Organization-wide configuration

## Development

### Run Prisma Studio

```bash
npx prisma studio
```

### Create New Migration

```bash
npx prisma migrate dev --name migration_name
```

### Reset Database

```bash
npx prisma migrate reset
```

## Production Deployment

1. Set production environment variables
2. Build the application: `npm run build`
3. Start the production server: `npm start`
4. Run database migrations on production database

## License

MIT
