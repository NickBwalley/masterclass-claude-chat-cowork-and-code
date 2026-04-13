# CalTrack — Calorie Tracker

A no-login daily calorie and macro tracker. Log what you eat, see your totals instantly, and persist everything across page refreshes via a local SQLite database.

## Running the App

```bash
npm install
npm run dev
# → http://localhost:3000
```

## Tech Stack

| Layer     | Technology                        |
|-----------|-----------------------------------|
| Framework | Next.js 15 (App Router)           |
| Language  | TypeScript                        |
| Styling   | Tailwind CSS                      |
| Database  | SQLite via `better-sqlite3`       |
| Runtime   | Node.js                           |

## Design System

- **Fonts:** `Outfit` (display/headings) + `DM Sans` (body) — loaded via `next/font/google`
- **Palette:** Warm parchment bg (`#F4F1EB`), forest green primary (`#2D6A4F`), warm surfaces
- **Tailwind tokens:** `app-bg`, `app-border`, `ink`, `ink-muted`, `surface-warm`, `shadow-card`
- **Animations:** `animate-fade-in`, `animate-slide-up`, SVG ring fill via CSS transition

## Features

- **Daily summary** — SVG calorie ring (green/amber/red), progress bar, protein/carbs/fat macros
- **Food search** — filter 28 common foods by name in real time
- **Quick-add grid** — click + on any food card to open the servings modal
- **Meal categories** — Breakfast / Lunch / Dinner / Snack; persistent dropdown in Add Food header
- **Servings modal** — meal picker, adjust servings in 0.25 increments, live nutritional preview
- **AI text lookup** — describe a meal in plain English; Gemini returns calories + macros
- **AI photo analysis** — upload or take a photo; Gemini identifies the meal and estimates nutrition
- **Food log** — grouped by meal with per-group subtotals; hover to reveal remove button
- **Loading skeletons** — animated pulse cards while log data fetches
- **Persistence** — SQLite `calorie_tracker.db`, survives server restarts

## Folder Structure

```
src/
├── app/
│   ├── layout.tsx              # Outfit + DM Sans fonts, root layout
│   ├── page.tsx                # State, MealPill, tab switcher, skeleton
│   ├── globals.css             # Tailwind base + body styles
│   └── api/
│       ├── foods/route.ts      # GET /api/foods?q=
│       ├── log/
│       │   ├── route.ts        # GET+POST /api/log?date= (includes meal field)
│       │   └── [id]/route.ts   # DELETE /api/log/:id
│       └── analyze/
│           ├── text/route.ts   # POST /api/analyze/text
│           └── image/route.ts  # POST /api/analyze/image
├── components/
│   ├── DailySummary.tsx        # SVG calorie ring, macro items
│   ├── SearchBar.tsx           # Controlled text input with clear button
│   ├── FoodGrid.tsx            # Responsive grid wrapper + empty state
│   ├── FoodCard.tsx            # Food tile with calorie badge + macro chips
│   ├── AddServingsModal.tsx    # Meal picker + servings stepper + preview
│   ├── AiTextSearch.tsx        # AI meal description → nutrition lookup
│   ├── AiImageUpload.tsx       # AI photo upload → nutrition analysis
│   └── FoodLog.tsx             # Grouped by meal, card-style entries
└── lib/
    ├── types.ts                # Food, LogEntry, DailyTotals, NutritionResult, MealCategory
    ├── db.ts                   # SQLite init, schema, meal column migration, seed
    ├── gemini.ts               # Gemini client singleton + nutrition helpers
    └── foods-data.ts           # 28 pre-loaded common foods
```

## API Reference

| Method | Path                  | Description                              |
|--------|-----------------------|------------------------------------------|
| GET    | `/api/foods?q=`       | All foods, optionally filtered by name   |
| GET    | `/api/log?date=`      | Log entries for a given YYYY-MM-DD date  |
| POST   | `/api/log`            | Add an entry (accepts `meal` field)      |
| DELETE | `/api/log/:id`        | Remove a log entry                       |
| POST   | `/api/analyze/text`   | Analyze meal description → NutritionResult |
| POST   | `/api/analyze/image`  | Analyze meal photo → NutritionResult     |

## Environment Variables

```
GEMINI_API_KEY=your-key-here
```

## Next Steps

- [ ] Deploy to Vercel (swap `better-sqlite3` for Turso/libSQL for serverless compat)
- [ ] Daily calorie goal setting (currently hardcoded to 2,000 kcal)
- [ ] Date picker to browse historical logs
- [ ] Food history charts (weekly calorie/macro trends)
- [ ] Barcode scanning via Gemini Vision or Open Food Facts API
- [ ] Custom food creation
- [ ] CSV / JSON export
- [ ] PWA support (offline, installable on mobile)
