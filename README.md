# DailyTrack — Daily Work Tracker PWA

A responsive, dark-mode-first Progressive Web App built with **React (Vite)**, **Tailwind CSS**, **Lucide Icons**, and **Supabase** (with automatic `localStorage` fallback).

## Features
- **Today View:** Date header, progress bar (`Completed / Total`), **To Do Today** and **Done Today** sections, quick-add bar (top on desktop, bottom above nav on mobile).
- **Task Details:** Title, optional notes, priority badge (`High` / `Medium` / `Low`), category tag, and touch-friendly completion checkbox with smooth animation and undo toast.
- **Rollover Banner:** Unfinished tasks from yesterday appear in an **Unfinished from Yesterday** banner with one-click **Move to Today** and **Delete**.
- **History & Streak:** Interactive monthly calendar showing planned vs. completed tasks for any date and a daily streak counter.
- **Filtering & Search:** Filter today's tasks by priority, category, or search query.
- **Theme:** High-contrast dark mode by default with a light mode toggle.
- **PWA Support:** `manifest.json`, service worker (`sw.js`), and icons for **Add to Home Screen** (mobile) and **Install App** (desktop).
- **Auth & Live Sync:** Email + Password login via Supabase Auth with Row Level Security (RLS) and realtime syncing across devices.

## Quick Start (Local Mode — works out of the box)
```bash
npm install
npm run dev
```
Without Supabase keys, DailyTrack automatically falls back to `localStorage` and seeds a few sample tasks so you can try everything immediately.

## Connecting Supabase for Cloud Sync & Auth
1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in your Supabase Dashboard and run the contents of [`supabase_schema.sql`](./supabase_schema.sql).
   - Creates `tasks` and `categories` tables
   - Enables Row Level Security (RLS) so only your authenticated account can access your data
   - Enables Realtime sync across phone and laptop
3. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
4. In Supabase Dashboard → **Project Settings → API**, copy your **Project URL** and **anon public key** into `.env`:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```
5. Restart the dev server (`npm run dev`). The app will now display the Email + Password login/signup screen and sync live across all your devices.

## Production Build & PWA Install
```bash
npm run build
npm run preview
```
The service worker registers automatically in production builds (`dist/`). Open the deployed HTTPS URL (or `localhost`) in Chrome/Edge/Safari and click **Install App** or **Add to Home Screen**.
