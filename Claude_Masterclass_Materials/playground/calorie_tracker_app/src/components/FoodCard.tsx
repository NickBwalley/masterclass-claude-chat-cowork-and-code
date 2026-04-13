"use client";

import type { Food } from "@/lib/types";

interface Props {
  food: Food;
  onAdd: (food: Food) => void;
}

export default function FoodCard({ food, onAdd }: Props) {
  return (
    <div className="group bg-surface rounded-xl border border-app-border p-4 hover:border-primary/40 hover:shadow-card-md transition-all duration-200 cursor-default">
      {/* Top row: name + add button */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-ink text-sm leading-snug truncate">
            {food.name}
          </p>
          <p className="text-[11px] text-ink-faint mt-0.5">{food.servingSize}</p>
        </div>
        <button
          onClick={() => onAdd(food)}
          className="flex-shrink-0 w-7 h-7 rounded-full bg-primary-muted text-primary hover:bg-primary hover:text-white flex items-center justify-center text-lg font-bold transition-colors leading-none"
          aria-label={`Add ${food.name}`}
        >
          +
        </button>
      </div>

      {/* Calorie badge + macro chips */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="bg-surface-warm border border-app-border text-ink font-display font-bold text-xs px-2 py-0.5 rounded-lg">
          {food.calories} kcal
        </span>
        <span className="text-[11px] text-blue-600 font-medium bg-blue-50 px-1.5 py-0.5 rounded-md">
          P {food.protein}g
        </span>
        <span className="text-[11px] text-amber-600 font-medium bg-amber-50 px-1.5 py-0.5 rounded-md">
          C {food.carbs}g
        </span>
        <span className="text-[11px] text-red-500 font-medium bg-red-50 px-1.5 py-0.5 rounded-md">
          F {food.fat}g
        </span>
      </div>
    </div>
  );
}
