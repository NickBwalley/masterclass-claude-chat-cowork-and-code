# Gemini Frontend Integration — 2026-04-13

## What Was Added

The two Gemini API routes built earlier are now connected to the UI. Users have three ways to add food, selectable via a tab switcher:

| Tab | Label | How it works |
|-----|-------|-------------|
| Quick Add | 🔍 | Existing search + food grid (unchanged) |
| Describe | ✨ | Type a meal description → AI returns nutrition → confirm to log |
| Photo | 📷 | Upload/take a photo → preview → AI analyzes → confirm to log |

All three paths write to the same SQLite database via `POST /api/log`.

## New Components

### `AiTextSearch.tsx`
Manages: textarea input, loading state, result card, error state, add-to-log action.

States:
- **idle** — textarea + "Analyze with AI" button
- **loading** — button shows animated dots, textarea disabled
- **result** — violet-tinted result card with macro breakdown + "Add to Log" / "Try again" buttons
- **error** — red banner with the error message from the API

`Enter` (without `Shift`) submits the query so users don't need to reach for the button.

### `AiImageUpload.tsx`
Manages: file selection (click or drag-and-drop), image preview, loading overlay, result panel, add-to-log action.

States:
- **empty** — dashed upload zone, highlights on drag-over
- **image selected** — full-width preview + "Analyze Photo" button
- **loading** — spinner overlay on the image
- **result** — split layout: image on the left, AI nutrition panel on the right; "Add to Log" + "Try another" buttons
- **error** — red banner below image

Client-side validation (before hitting the API): file must be `image/*`, under 4 MB.

## Key Decisions

**Shared `onAdd` handler.** Both `AiTextSearch` and `AiImageUpload` receive an `onAdd: (result: NutritionResult) => Promise<void>` prop. `page.tsx` provides `handleAddAiResult`, which constructs the log payload (using `ai-<timestamp>` as `foodId`, servings = 1) and updates the log state. This keeps the log-writing logic in one place.

**Tab switcher over always-visible panels.** Showing all three input modes simultaneously would crowd the page. A pill-style tab switcher keeps the existing Quick Add flow unchanged while AI modes are one tap away.

**Violet accent for AI tabs.** The existing app uses green. Violet/indigo signals "AI-powered" without clashing — a standard pattern users recognise. Green is preserved for the Quick Add tab and for existing food cards.

**Confirmation before logging.** Neither AI component logs silently. The user always sees the nutrition estimate and presses "Add to Log" to confirm. This is important because AI estimates can be off, and accidental silent additions would be hard to notice.

**`foodId` for AI entries.** The log schema requires a `foodId`. For AI-sourced entries there is no food in the `foods` table, so we use `ai-<timestamp>` as a synthetic ID. These entries display correctly in the log (they use `foodName`, not a joined name from the foods table).

## What's Deferred

- **Serving adjustment for AI results** — currently AI entries are always logged as 1 serving. A future iteration could show the servings stepper before confirming, the same way the Quick Add modal works.
- **Multiple-item breakdown** — the API returns a single combined `NutritionResult` per query. If the user wants individual items from a photo (e.g., "chicken" and "rice" as separate log entries), that would require a backend change to return an array.
- **Barcode scanning** — not yet implemented.

## Files Changed

| Action | File |
|--------|------|
| Created | `src/components/AiTextSearch.tsx` |
| Created | `src/components/AiImageUpload.tsx` |
| Modified | `src/app/page.tsx` — tab switcher, `handleAddAiResult`, imports |
| Modified | `CLAUDE.md` — features list, folder structure, What's Next |
