"use client";

import { useState } from "react";
import type { Food, MealCategory } from "@/lib/types";

interface Props {
  food: Food;
  defaultMeal: MealCategory;
  onConfirm: (food: Food, servings: number, meal: MealCategory) => void;
  onClose: () => void;
}

const MEAL_OPTIONS: { key: MealCategory; label: string; icon: string }[] = [
  { key: "breakfast", label: "Breakfast", icon: "☀️" },
  { key: "lunch", label: "Lunch", icon: "🌤️" },
  { key: "dinner", label: "Dinner", icon: "🌙" },
  { key: "snack", label: "Snack", icon: "🍎" },
];

export default function AddServingsModal({
  food,
  defaultMeal,
  onConfirm,
  onClose,
}: Props) {
  const [servings, setServings] = useState(1);
  const [meal, setMeal] = useState<MealCategory>(defaultMeal);

  const scaled = (v: number) => Math.round(v * servings * 10) / 10;

  return (
    <div
      className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-surface rounded-2xl shadow-modal w-full max-w-sm animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-app-border">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="font-display font-bold text-xl text-ink leading-tight">
                {food.name}
              </h2>
              <p className="text-sm text-ink-muted mt-0.5">
                Per serving: {food.servingSize}
              </p>
            </div>
            <button
              onClick={onClose}
              className="w-7 h-7 rounded-full text-ink-faint hover:text-ink hover:bg-surface-warm flex items-center justify-center transition-colors flex-shrink-0 ml-3"
              aria-label="Close"
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>

        <div className="px-6 py-5 space-y-5">
          {/* Meal category */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-ink-muted mb-2">
              Meal
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {MEAL_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  onClick={() => setMeal(opt.key)}
                  className={`flex flex-col items-center gap-1 py-2 px-1 rounded-xl text-xs font-medium transition-all ${
                    meal === opt.key
                      ? "bg-primary text-white shadow-sm"
                      : "bg-surface-warm text-ink-muted hover:bg-app-border"
                  }`}
                >
                  <span className="text-base leading-none">{opt.icon}</span>
                  <span className="leading-none">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Servings stepper */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-ink-muted mb-2">
              Servings
            </label>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setServings((s) => Math.max(0.25, +(s - 0.25).toFixed(2)))}
                className="w-10 h-10 rounded-full border border-app-border text-ink-muted hover:border-primary hover:text-primary hover:bg-primary-muted flex items-center justify-center text-xl font-light transition-all"
                aria-label="Decrease servings"
              >
                −
              </button>
              <input
                type="number"
                min="0.25"
                step="0.25"
                value={servings}
                onChange={(e) =>
                  setServings(Math.max(0.25, parseFloat(e.target.value) || 1))
                }
                className="flex-1 text-center border border-app-border rounded-xl py-2.5 text-ink font-display font-bold text-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
              />
              <button
                onClick={() => setServings((s) => +(s + 0.25).toFixed(2))}
                className="w-10 h-10 rounded-full border border-app-border text-ink-muted hover:border-primary hover:text-primary hover:bg-primary-muted flex items-center justify-center text-xl font-light transition-all"
                aria-label="Increase servings"
              >
                +
              </button>
            </div>
          </div>

          {/* Nutrition preview */}
          <div className="bg-surface-warm rounded-xl p-4 border border-app-border">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-faint mb-3">
              Nutrition Preview
            </p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              <NutritionRow label="Calories" value={`${scaled(food.calories)} kcal`} bold />
              <NutritionRow label="Protein" value={`${scaled(food.protein)}g`} color="text-blue-600" />
              <NutritionRow label="Carbs" value={`${scaled(food.carbs)}g`} color="text-amber-600" />
              <NutritionRow label="Fat" value={`${scaled(food.fat)}g`} color="text-red-500" />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="px-6 pb-6 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl border border-app-border text-ink-muted font-medium hover:bg-surface-warm transition text-sm"
          >
            Cancel
          </button>
          <button
            onClick={() => onConfirm(food, servings, meal)}
            className="flex-1 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary-dark transition text-sm shadow-sm"
          >
            Add to Log
          </button>
        </div>
      </div>
    </div>
  );
}

function NutritionRow({
  label,
  value,
  bold,
  color,
}: {
  label: string;
  value: string;
  bold?: boolean;
  color?: string;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-ink-muted text-xs">{label}</span>
      <span
        className={`text-xs font-semibold ${bold ? "text-ink font-display text-sm font-bold" : (color ?? "text-ink")}`}
      >
        {value}
      </span>
    </div>
  );
}
