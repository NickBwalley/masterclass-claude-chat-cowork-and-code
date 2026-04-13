"use client";

import type { LogEntry, MealCategory } from "@/lib/types";

interface Props {
  entries: LogEntry[];
  onRemove: (id: number) => void;
}

const MEAL_ORDER: MealCategory[] = ["breakfast", "lunch", "dinner", "snack"];

const MEAL_CONFIG: Record<
  MealCategory,
  { label: string; icon: string; accent: string; bg: string }
> = {
  breakfast: {
    label: "Breakfast",
    icon: "☀️",
    accent: "text-amber-700",
    bg: "bg-amber-50",
  },
  lunch: {
    label: "Lunch",
    icon: "🌤️",
    accent: "text-sky-700",
    bg: "bg-sky-50",
  },
  dinner: {
    label: "Dinner",
    icon: "🌙",
    accent: "text-indigo-700",
    bg: "bg-indigo-50",
  },
  snack: {
    label: "Snack",
    icon: "🍎",
    accent: "text-green-700",
    bg: "bg-green-50",
  },
};

export default function FoodLog({ entries, onRemove }: Props) {
  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-16 h-16 rounded-2xl bg-surface flex items-center justify-center text-3xl shadow-card mb-4">
          🥗
        </div>
        <p className="font-display font-semibold text-ink text-base">
          Nothing logged yet
        </p>
        <p className="text-sm text-ink-muted mt-1 max-w-[220px]">
          Add foods from the grid above or describe your meal to the AI
        </p>
      </div>
    );
  }

  // Group entries by meal, preserving order
  const grouped: Partial<Record<MealCategory, LogEntry[]>> = {};
  for (const meal of MEAL_ORDER) {
    const mealEntries = entries.filter((e) => (e.meal || "breakfast") === meal);
    if (mealEntries.length > 0) grouped[meal] = mealEntries;
  }

  return (
    <div className="space-y-5 animate-fade-in">
      {MEAL_ORDER.filter((m) => grouped[m]).map((meal) => {
        const mealEntries = grouped[meal]!;
        const cfg = MEAL_CONFIG[meal];
        const mealCalories = Math.round(
          mealEntries.reduce((sum, e) => sum + e.calories, 0)
        );

        return (
          <div key={meal}>
            {/* Meal header */}
            <div className="flex items-center justify-between mb-2 px-1">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide px-2.5 py-1 rounded-full ${cfg.bg} ${cfg.accent}`}
                >
                  <span>{cfg.icon}</span>
                  {cfg.label}
                </span>
              </div>
              <span className="text-xs font-semibold text-ink-muted tabular-nums">
                {mealCalories} kcal
              </span>
            </div>

            {/* Entries */}
            <div className="space-y-2">
              {mealEntries.map((entry) => (
                <LogEntryCard
                  key={entry.id}
                  entry={entry}
                  onRemove={onRemove}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function LogEntryCard({
  entry,
  onRemove,
}: {
  entry: LogEntry;
  onRemove: (id: number) => void;
}) {
  return (
    <div className="flex items-center gap-3 bg-surface rounded-xl border border-app-border px-4 py-3 shadow-card hover:shadow-card-md transition-shadow group">
      {/* Calorie badge */}
      <div className="flex-shrink-0 w-12 text-center">
        <p className="font-display font-bold text-base text-ink leading-none">
          {Math.round(entry.calories)}
        </p>
        <p className="text-[10px] text-ink-faint font-medium">kcal</p>
      </div>

      {/* Divider */}
      <div className="w-px h-8 bg-app-border flex-shrink-0" />

      {/* Name + macros */}
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2">
          <p className="font-semibold text-ink text-sm truncate">{entry.foodName}</p>
          {entry.servings !== 1 && (
            <span className="text-xs text-ink-faint flex-shrink-0">
              ×{entry.servings}
            </span>
          )}
        </div>
        <div className="flex gap-3 mt-0.5 text-xs text-ink-muted">
          <span className="text-blue-600 font-medium">
            P {Math.round(entry.protein * 10) / 10}g
          </span>
          <span className="text-amber-600 font-medium">
            C {Math.round(entry.carbs * 10) / 10}g
          </span>
          <span className="text-red-500 font-medium">
            F {Math.round(entry.fat * 10) / 10}g
          </span>
        </div>
      </div>

      {/* Remove */}
      <button
        onClick={() => onRemove(entry.id)}
        className="flex-shrink-0 w-7 h-7 rounded-full text-ink-faint hover:text-red-500 hover:bg-red-50 flex items-center justify-center transition-colors opacity-0 group-hover:opacity-100"
        aria-label={`Remove ${entry.foodName}`}
      >
        <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
          <path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </svg>
      </button>
    </div>
  );
}
