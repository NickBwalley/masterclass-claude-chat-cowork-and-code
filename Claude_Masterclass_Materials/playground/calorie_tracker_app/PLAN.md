# CalTrack — Plan

## What We Built

A no-login daily calorie and macro tracker built with Next.js 15 (App Router), TypeScript, Tailwind CSS, and SQLite via `better-sqlite3`. Users can:

- Log foods from a 28-item quick-add grid
- Describe a meal in plain English → Gemini returns calories + macros
- Upload or take a photo of their meal → Gemini analyzes nutrition
- See a live daily summary with a calorie ring and macro breakdown
- Remove logged items

All data persists in a local SQLite database across server restarts.

## What We Improved

### Design system
- Replaced generic Inter font with **Outfit** (display) + **DM Sans** (body)
- Warm parchment palette (`#F4F1EB` bg, `#2D6A4F` forest green, warm borders)
- Semantic Tailwind tokens: `app-bg`, `app-border`, `ink`, `surface-warm`, `card` shadow
- CSS keyframe animations: `fade-in`, `slide-up`, ring fill transition

### Daily summary
- SVG calorie ring (stroke-dasharray arc) replaces flat progress bar
- Color-codes green → amber → red as you approach and exceed goal
- Macro section uses colored accent bars + Outfit numerals

### Meal categories
- `meal` column added to SQLite `food_log` (safe `ALTER TABLE` migration)
- GET/POST API routes include meal field
- Persistent **MealPill** dropdown in the Add Food header — shows active meal
- AddServingsModal shows a 4-option meal picker, defaults to active meal
- AI adds (text + photo) log to the active meal

### Food log
- Grouped by Breakfast / Lunch / Dinner / Snack with per-group calorie subtotals
- Card-style entries: calorie badge, colored macro chips, hover-reveal remove button

### Interactions and polish
- Frosted-glass sticky header
- Animated skeleton loading cards
- Improved empty states with icon cards
- Smooth tab transitions and modal slide-up animation
- Focus ring colors match primary palette

## Future Roadmap

### Near-term
- **Deploy to Vercel** — swap `better-sqlite3` for Turso (libSQL) or PlanetScale for a serverless-compatible DB
- **Daily calorie goal setting** — let users set their own goal (stored in localStorage or DB)
- **Date picker** — browse and compare historical logs

### Medium-term
- **Food history charts** — weekly calorie/macro trends using Recharts or a lightweight canvas lib
- **Barcode scanning** — send barcode image to Gemini Vision or Open Food Facts API
- **Custom food creation** — add foods not in the seed data

### Long-term
- **User preferences** — target macros, dietary restrictions, units (kcal vs kJ)
- **CSV / JSON export** — download full history
- **PWA** — install on mobile, offline support via service worker
- **Streaks and insights** — consecutive logging days, weekly average vs goal
