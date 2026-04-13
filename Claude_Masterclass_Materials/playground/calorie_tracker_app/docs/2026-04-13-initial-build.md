# Initial Build — 2026-04-13

## What Was Built

A full-stack calorie tracking web app built in a single session. Users can:
- See a daily calorie and macro summary at a glance
- Search and browse 28 pre-loaded common foods
- Add foods via a servings modal (adjustable in 0.25 increments)
- Remove entries from the food log
- Have all data persist across page refreshes via a local SQLite database

## Technical Decisions

### Next.js 16 (App Router)
**Chosen because:** App Router is the current standard; API routes live alongside pages with no extra server setup. The file-based routing convention maps neatly to the three API endpoints needed (`/api/foods`, `/api/log`, `/api/log/[id]`).

### TypeScript
**Chosen because:** The data model (Food, LogEntry, DailyTotals) is small but shared across the API layer and UI. TypeScript catches shape mismatches at compile time and makes the API contract explicit with zero overhead for a project of this size.

### Tailwind CSS
**Chosen because:** Utility-first styling eliminates the need for a CSS file per component. For a single-page app with a consistent design language (greens for health, badge colours per macro), Tailwind keeps iteration fast.

### better-sqlite3 (SQLite)
**Chosen because:** The app has no authentication, no multi-user requirements, and needs to work offline without a remote database. SQLite is embedded, zero-config, and `better-sqlite3` is synchronous — perfect for Next.js API route handlers where async SQLite drivers would add unnecessary complexity. The database file (`calorie_tracker.db`) lives in the project root.

**Alternatives considered:**
- `localStorage` — discarded because it is client-only; the API layer can't read it, and it is easy to clear by accident.
- PostgreSQL / MySQL — overkill for a local single-user app.
- Prisma — adds a build step and migration overhead not justified for two tables.

### Schema auto-migration on startup
**Chosen because:** There is no CI/CD pipeline or multi-instance deployment. Running `CREATE TABLE IF NOT EXISTS` on every cold start is safe, instant, and removes the need for a separate migration command.

### Seed data in code, not SQL files
**Chosen because:** The 28 foods are static, typed, and referenced in tests/documentation. Keeping them in `foods-data.ts` allows TypeScript to validate the shape and makes future additions a one-line change.

### Client-side state management (useState + fetch)
**Chosen because:** The app has one page and two orthogonal data concerns (food catalogue + daily log). React Query or Zustand would be over-engineering. Simple `fetch` in `useEffect` with `useState` is readable and sufficient.

### 2,000 kcal hardcoded goal
**Chosen because:** This is the standard reference daily intake. A settings screen is in the backlog but out of scope for the initial build.

## What Was Not Built (and Why)

| Feature | Reason deferred |
|---|---|
| Date picker / history | Out of scope for MVP; data model supports it (`date` column in log) |
| Custom food creation | Adds a form + CRUD endpoint; deferred to v2 |
| Gemini AI suggestions | API key is wired in `.env`; integration deferred pending product decision |
| User accounts / auth | Explicitly excluded per requirements |
| Dark mode | Not requested |
| PWA / offline | Not requested |

## Files Created

```
src/app/layout.tsx
src/app/globals.css
src/app/page.tsx
src/app/api/foods/route.ts
src/app/api/log/route.ts
src/app/api/log/[id]/route.ts
src/components/DailySummary.tsx
src/components/SearchBar.tsx
src/components/FoodGrid.tsx
src/components/FoodCard.tsx
src/components/AddServingsModal.tsx
src/components/FoodLog.tsx
src/lib/types.ts
src/lib/db.ts
src/lib/foods-data.ts
next.config.ts
tailwind.config.ts
postcss.config.mjs
tsconfig.json
package.json
CLAUDE.md
.env
.gitignore
docs/2026-04-13-initial-build.md  (this file)
```
