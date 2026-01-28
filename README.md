# PlayTestHub

A SaaS platform for managing game playtesting sessions.

## Quick Start

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Update .env.local with your Supabase credentials

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run type checking
npm run typecheck
```

## Deployment

Deploy to Vercel:

```bash
vercel
```

Configure environment variables in Vercel dashboard.

## Database Setup

1. Create a Supabase project
2. Run the SQL from `supabase/schema.sql` in the SQL editor
3. Update `.env.local` with your Supabase URL and keys

## Stack

- Next.js 14 (App Router)
- TypeScript
- Supabase (PostgreSQL + Auth)
- Vercel (Deployment)
