# houseofcuisines

# House of Cuisines Frontend Demo

This is a frontend-only, backend-ready React + Vite demo website for House of Cuisines.

## Run locally

```bash
npm install
npm run dev
```

## Deploy on Vercel

This project is ready for Vercel as a Vite frontend.

- Build command: `npm run build`
- Output directory: `dist`
- Config file: `vercel.json`

## What is included

- Premium React UI with glassmorphism styling and large whitespace layout
- Auto-rotating hero image carousel
- Floating WhatsApp CTA button
- Interactive menu with category filters and search
- Add-to-cart with quantity controls
- Checkout form with delivery options and payment methods (UPI/Card/COD)
- Order persistence in `localStorage` (`hoc-demo-orders`)
- Reviews and branch cards (including Bathindi branch)
- Green premium theme based on business branding assets

## Backend-ready architecture

- `src/services.js` is the adapter layer (currently mock implementation)
- `src/backend-contract.js` defines future API contracts
- UI in `src/App.jsx` only consumes service functions

To integrate backend later:

1. Replace `fetchBusinessProfile`, `fetchMenuItems`, `fetchReviews`, `fetchHeroCarousel`, `fetchSupportedPayments`, and `submitOrder` in `src/services.js` with real API calls.
2. Keep returned payload shapes consistent with `src/backend-contract.js`.
3. Move seed data from `src/data.js` into backend DB/services.

## Important data note

The provided short Google share URL did not return usable business profile data from automated fetch.
Current phones/review text/menu are demo seed content and should be replaced with verified values.
