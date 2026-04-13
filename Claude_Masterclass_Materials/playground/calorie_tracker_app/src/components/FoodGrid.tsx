"use client";

import type { Food } from "@/lib/types";
import FoodCard from "./FoodCard";

interface Props {
  foods: Food[];
  onAdd: (food: Food) => void;
}

export default function FoodGrid({ foods, onAdd }: Props) {
  if (foods.length === 0) {
    return (
      <div className="flex flex-col items-center py-10 text-center">
        <div className="w-12 h-12 rounded-2xl bg-surface flex items-center justify-center text-2xl shadow-card mb-3">
          🔍
        </div>
        <p className="font-semibold text-ink-muted text-sm">No foods match your search</p>
        <p className="text-xs text-ink-faint mt-1">Try a different keyword</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
      {foods.map((food) => (
        <FoodCard key={food.id} food={food} onAdd={onAdd} />
      ))}
    </div>
  );
}
