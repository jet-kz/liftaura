# Liftaura Initiative

Next.js full-stack site: public website, online application form with secure document upload, email notifications, and an admin area for reviewing applications.

## How it works

- **Applications** are saved to a Supabase Postgres table (`applications`). Each gets an ID like `LFT-2612-7K3Q9M`.
- **Documents** (PDF/JPG/PNG, max 5 MB each) upload straight from the browser to a **private** Supabase Storage bucket using one-time signed URLs. They are never publicly accessible; admins get 10-minute signed links.
- **Email** (SMTP via Nodemailer): on submission, a notification goes to `ADMIN_NOTIFY_EMAIL` and a confirmation with the application ID goes to the applicant. Contact-form messages are emailed too.
- **Admin** at `/admin`: sign in with an account listed in `ADMIN_USERS`; search/filter applications, view details, view/download documents, set status and add notes.

## Setup

1. Create a project at [supabase.com](https://supabase.com). Set `SUPABASE_DB_URL` in `.env.local` and run `npm run db:push` (or paste [`supabase/migrations/20261210000000_init.sql`](supabase/migrations/20261210000000_init.sql) into the **SQL Editor**).
2. Copy `.env.example` to `.env.local` and fill in the values:
   - `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (Project Settings → API). Keep the service-role key secret.
   - SMTP settings. For Gmail, turn on 2-step verification and create an **App Password** for `SMTP_PASS`.
   - `ADMIN_USERS` (`email:password` pairs) and a random `ADMIN_SESSION_SECRET` (32+ characters).
   - `SITE_URL` (your live domain).
3. `pnpm install` then `pnpm dev`.

When deploying (e.g. Vercel), add the same environment variables in the hosting dashboard.

## Editing content

Document requirements per category, categories, donation account and contact details live in [`lib/application-config.ts`](lib/application-config.ts).
