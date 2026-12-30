# Siri Sanjeevani Hospitals — React + Tailwind + Framer Motion

Multi-file React (Vite) starter project for **Siri Sanjeevani Hospitals — Pain Superspeciality & Orthopaedic Center, Srikakulam**.

## Features Included
- **Left → Right Hover Sweep & Right → Left Leave Retreat** on all CTA buttons (`src/index.css` `.btn-sweep`)
- **Custom Cursor with Dot on Buttons** (`src/components/CustomCursor.jsx` — ring follows smoothly and displays a crisp dot when hovering buttons/links)
- **Subtle 3D Perspective Scroll & Text Animations** (Framer Motion `whileInView` + headline entrance + scroll progress bar)
- **Bilingual English / తెలుగు Toggle** (`src/data/hospitalData.js`)
- **Full Hospital Structure:** Utility bar, sticky nav, editorial split hero with quick search, quick-access strip, departments & modals, searchable treatment directory, doctors & profiles, diagnostics showcase, about & 3-step journey, appointment form, Google Maps link, and sticky mobile call/book bar.

## How to Run Locally
```bash
npm install
npm run dev
```
Then open the URL printed by Vite (usually `http://localhost:5173`).

## Production Build
```bash
npm run build
```
Deploy `dist/` to Vercel, Netlify, or any static host over HTTPS.
