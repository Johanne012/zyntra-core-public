# ZYNTRA Directory Web

Dependency-free, mobile-first directory UI connected to the dedicated Supabase staging project.

- Static HTML, CSS and browser JavaScript; no package manager or runtime library.
- Reads only public.directory_categories and public.directory_listings.
- Uses the Supabase publishable key in config.js. It is designed for browser exposure; RLS and least-privilege grants remain mandatory.
- Never place a service-role or secret key in this folder.
- Arabic RTL and English LTR are supported.

Current scope: browse and client-side filtering only. No sign-up, provider writes, contact handoff, reports, reviews, payments, wallets, messaging or verification claims. No provider listings are seeded; the UI shows an empty state until real providers submit content through a controlled workflow.

The config points to ZYNTRA Staging, not the business database or production. Serve this folder over HTTP(S); do not open the HTML directly as a file URL.
