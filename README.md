# Tapbiz - NFC digital business card starter

A beginner-friendly React + Vite + Supabase starter for a multi-customer digital business card service.

## Included in this starter

- Landing page and responsive design
- Supabase email/password registration and login
- Authenticated customer dashboard
- One editable business profile per account
- Public profile at `/p/:slug`
- Social links, WhatsApp, Google reviews, Maps and website links
- Downloadable vCard contact
- QR code on each public profile
- NFC inventory database table foundation
- Row Level Security policies
- Netlify SPA routing configuration

## 1. Install prerequisites

Install Node.js 20.19+ or 22.12+ from https://nodejs.org/ and a code editor such as VS Code.

## 2. Create the Supabase project

1. Go to https://supabase.com/dashboard and create a project.
2. Open SQL Editor in the Supabase dashboard.
3. Open `supabase/schema.sql` from this project, copy all SQL, paste it into SQL Editor and click Run.
4. Open Project Settings > API Keys (or the Connect panel).
5. Copy the Project URL and the publishable key. Do not copy a secret/service-role key into the browser app.

## 3. Configure the app

In this folder, make a copy of `.env.example` named `.env.local`.

Add your actual values:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
```

Never commit `.env.local` to Git. The `.gitignore` already excludes it.

## 4. Install and run

Open a terminal in this project folder and run:

```bash
npm install
npm run dev
```

Open the local address printed by Vite, usually http://localhost:5173.

Create an account, verify your email if Supabase email confirmation is enabled, log in, create your first card, and edit it.

## 5. Publish on Netlify

1. Push this folder to a GitHub repository.
2. In Netlify, choose Add new site > Import an existing project and select the repository.
3. Netlify should read `netlify.toml`. Build command: `npm run build`. Publish directory: `dist`.
4. In Site configuration > Environment variables, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
5. Trigger a new deploy.
6. In Supabase Authentication > URL Configuration, set your Site URL to your deployed Netlify URL and add that URL to Redirect URLs.

## 6. Program an NFC card

1. Create a profile and open its public URL, for example `https://yourdomain.com/p/alex-morgan-x7k2`.
2. Copy the full HTTPS URL.
3. Use an NFC writing app on a phone that supports NFC writing.
4. Choose Write / Add a record / URL and paste the profile URL.
5. Tap an NTAG213 or NTAG215 card to write it.
6. Test with a second phone. Keep a QR code as a fallback.

The NFC chip stores the URL only. The profile content stays online in Supabase, so edits appear without rewriting the tag.

## Important limitations before commercial launch

This is a working starter, not a fully audited SaaS product. It currently supports one profile per customer account. The database includes an NFC card inventory table, but the customer UI does not yet manage card inventory or write NFC tags. The editor accepts a hosted logo URL rather than uploading files. There is no platform super-admin, billing, analytics, custom domains, team accounts, or audit log yet.

Before accepting paying customers, add automated tests, server-side role management for platform administrators, rate limits, backup and restore procedures, privacy/consent flows, and a security review. Never expose Supabase secret keys in frontend code. RLS policies are the security boundary for browser access.
