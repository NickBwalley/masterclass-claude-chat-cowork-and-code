# Gemini Nutrition API — 2026-04-13

## What Was Added

Two new API routes that use Google's Gemini AI to estimate the nutrition content of a meal from either a text description or a photo:

| Route | Method | Input | Output |
|-------|--------|-------|--------|
| `/api/analyze/text` | POST | `{ query: string }` JSON body | `NutritionResult` |
| `/api/analyze/image` | POST | `FormData` with `image` file field | `NutritionResult` |

Both routes return a single `NutritionResult` object:

```typescript
{
  name: string;       // e.g. "Grilled chicken with rice and salad"
  calories: number;   // kcal
  protein: number;    // grams
  carbs: number;      // grams
  fat: number;        // grams
  servingSize: string; // e.g. "1 plate"
}
```

A shared `src/lib/gemini.ts` module initialises the Gemini client once and exports two typed helpers (`getNutritionFromText`, `getNutritionFromImage`) that both routes call. This mirrors the `lib/db.ts` singleton pattern already in the codebase.

## Model

`gemini-2.5-flash-lite` — chosen for low latency and cost-efficiency on straightforward nutrition estimation tasks. The model is referenced in one place (`lib/gemini.ts`) so it's easy to swap.

## Key Decisions

**Single combined result, not a breakdown.** A meal photo or text like "chicken with rice and salad" returns one aggregated `NutritionResult` for the whole meal. This matches how users will interact with the log (one tap to add the meal) and avoids UI complexity for a first integration.

**Multipart form-data for images.** The image route accepts a native file upload (`FormData` with an `image` field) rather than a base64 JSON body. This is the natural format for browser `<input type="file">` elements, which is how the frontend will wire this up next.

**4 MB image cap.** Gemini's inline data limit is ~20 MB, but 4 MB is a practical upper bound for mobile meal photos while keeping the server-side buffer allocation reasonable.

**Error-only on failure.** If Gemini cannot identify the food, the route returns HTTP 400 `{ error: "Could not identify food" }` rather than a low-confidence guess. The user gets a clear signal to retake the photo or rephrase the description — no silent bad data in the log.

**No try/catch in the prompt itself.** Gemini is instructed to return a structured error JSON (`{ "error": "..." }`) rather than relying on exception flow for expected failure cases. This keeps the happy path and the "can't identify" path both as JSON responses, with exceptions reserved for infrastructure failures (parse errors, missing API key).

## What's Deferred

- **Frontend wiring** — the two routes are ready; the page component and UI to invoke them will be added in the next session.
- **Barcode scanning** — planned for a future iteration after the basic text/image flow is validated.
- **Auto-logging** — the routes return nutrition data only; the user still confirms and taps "Add" before anything is written to the database.
- **Streaming** — responses are collected in full before returning. Streaming would reduce perceived latency but adds frontend complexity; deferred until the flow is stable.

## Files Changed

| Action | File |
|--------|------|
| Modified | `src/lib/types.ts` — added `NutritionResult` interface |
| Created | `src/lib/gemini.ts` — Gemini client + helpers |
| Created | `src/app/api/analyze/text/route.ts` |
| Created | `src/app/api/analyze/image/route.ts` |
| Modified | `CLAUDE.md` — updated API table, folder structure, env var note, What's Next |
| Added | `package.json` dependency: `@google/generative-ai` |
