"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import type { Food, LogEntry, DailyTotals, NutritionResult, MealCategory } from "@/lib/types";
import DailySummary from "@/components/DailySummary";
import SearchBar from "@/components/SearchBar";
import FoodGrid from "@/components/FoodGrid";
import FoodLog from "@/components/FoodLog";
import AddServingsModal from "@/components/AddServingsModal";
import AiTextSearch from "@/components/AiTextSearch";
import AiImageUpload from "@/components/AiImageUpload";

type AddMode = "quick" | "text" | "photo";

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function getSuggestedMeal(): MealCategory {
  const hour = new Date().getHours();
  if (hour < 10) return "breakfast";
  if (hour < 14) return "lunch";
  if (hour < 19) return "dinner";
  return "snack";
}

export default function Home() {
  const [foods, setFoods] = useState<Food[]>([]);
  const [log, setLog] = useState<LogEntry[]>([]);
  const [search, setSearch] = useState("");
  const [selectedFood, setSelectedFood] = useState<Food | null>(null);
  const [loading, setLoading] = useState(true);
  const [addMode, setAddMode] = useState<AddMode>("quick");
  const [activeMeal, setActiveMeal] = useState<MealCategory>(getSuggestedMeal);

  const today = todayISO();

  useEffect(() => {
    fetch("/api/foods")
      .then((r) => r.json())
      .then(setFoods)
      .catch(console.error);
  }, []);

  const fetchLog = useCallback(async () => {
    try {
      const r = await fetch(`/api/log?date=${today}`);
      const data = await r.json();
      setLog(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [today]);

  useEffect(() => {
    fetchLog();
  }, [fetchLog]);

  const filteredFoods = useMemo(() => {
    const q = search.toLowerCase();
    return q ? foods.filter((f) => f.name.toLowerCase().includes(q)) : foods;
  }, [foods, search]);

  const totals: DailyTotals = useMemo(
    () =>
      log.reduce(
        (acc, e) => ({
          calories: acc.calories + e.calories,
          protein: acc.protein + e.protein,
          carbs: acc.carbs + e.carbs,
          fat: acc.fat + e.fat,
        }),
        { calories: 0, protein: 0, carbs: 0, fat: 0 }
      ),
    [log]
  );

  const handleConfirmAdd = async (food: Food, servings: number, meal: MealCategory) => {
    const payload = {
      foodId: food.id,
      foodName: food.name,
      date: today,
      servings,
      meal,
      calories: Math.round(food.calories * servings * 10) / 10,
      protein: Math.round(food.protein * servings * 10) / 10,
      carbs: Math.round(food.carbs * servings * 10) / 10,
      fat: Math.round(food.fat * servings * 10) / 10,
    };
    try {
      const r = await fetch("/api/log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const entry = await r.json();
      setLog((prev) => [...prev, entry]);
    } catch (e) {
      console.error(e);
    } finally {
      setSelectedFood(null);
    }
  };

  const handleAddAiResult = async (result: NutritionResult) => {
    const payload = {
      foodId: `ai-${Date.now()}`,
      foodName: result.name,
      date: today,
      servings: 1,
      meal: activeMeal,
      calories: Math.round(result.calories * 10) / 10,
      protein: Math.round(result.protein * 10) / 10,
      carbs: Math.round(result.carbs * 10) / 10,
      fat: Math.round(result.fat * 10) / 10,
    };
    const r = await fetch("/api/log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const entry = await r.json();
    setLog((prev) => [...prev, entry]);
  };

  const handleRemove = async (id: number) => {
    try {
      await fetch(`/api/log/${id}`, { method: "DELETE" });
      setLog((prev) => prev.filter((e) => e.id !== id));
    } catch (e) {
      console.error(e);
    }
  };

  const displayDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <main className="min-h-screen bg-app-bg">
      {/* ── Header ── */}
      <header className="bg-surface/90 backdrop-blur-md border-b border-app-border sticky top-0 z-40">
        <div className="max-w-2xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center text-base shadow-sm">
              🥦
            </div>
            <span className="font-display font-bold text-ink text-lg tracking-tight">
              CalTrack
            </span>
          </div>
          <p className="text-xs font-medium text-ink-muted">{displayDate}</p>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">

        {/* ── Daily Summary ── */}
        <section aria-label="Daily summary">
          <DailySummary totals={totals} goal={2000} />
        </section>

        {/* ── Add Food ── */}
        <section aria-label="Add food">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display font-bold text-ink text-lg">Add Food</h2>
            {/* Active meal pill */}
            <MealPill meal={activeMeal} onChange={setActiveMeal} />
          </div>

          {/* Tab switcher */}
          <div className="flex gap-1 p-1 bg-surface rounded-xl border border-app-border mb-4">
            <TabButton
              active={addMode === "quick"}
              onClick={() => setAddMode("quick")}
              icon="🔍"
              label="Quick Add"
            />
            <TabButton
              active={addMode === "text"}
              onClick={() => setAddMode("text")}
              icon="✨"
              label="Describe"
              ai
            />
            <TabButton
              active={addMode === "photo"}
              onClick={() => setAddMode("photo")}
              icon="📷"
              label="Photo"
              ai
            />
          </div>

          {/* Tab content */}
          {addMode === "quick" && (
            <div className="space-y-3 animate-fade-in">
              <SearchBar value={search} onChange={setSearch} />
              <FoodGrid foods={filteredFoods} onAdd={setSelectedFood} />
            </div>
          )}

          {addMode === "text" && (
            <div className="bg-surface rounded-2xl border border-app-border shadow-card p-5 animate-fade-in">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-8 h-8 rounded-xl bg-violet-100 flex items-center justify-center text-sm flex-shrink-0">
                  ✨
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink">AI Nutrition Lookup</p>
                  <p className="text-xs text-ink-muted">Describe your meal in plain English</p>
                </div>
              </div>
              <AiTextSearch onAdd={handleAddAiResult} />
            </div>
          )}

          {addMode === "photo" && (
            <div className="bg-surface rounded-2xl border border-app-border shadow-card p-5 animate-fade-in">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-8 h-8 rounded-xl bg-violet-100 flex items-center justify-center text-sm flex-shrink-0">
                  📷
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink">Photo Analysis</p>
                  <p className="text-xs text-ink-muted">Take or upload a photo of your meal</p>
                </div>
              </div>
              <AiImageUpload onAdd={handleAddAiResult} />
            </div>
          )}
        </section>

        {/* ── Today's Log ── */}
        <section aria-label="Today's food log">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display font-bold text-ink text-lg">Today&apos;s Log</h2>
            {log.length > 0 && (
              <span className="text-xs font-medium text-ink-muted bg-surface border border-app-border px-2.5 py-1 rounded-full">
                {log.length} item{log.length !== 1 ? "s" : ""}
              </span>
            )}
          </div>

          {loading ? (
            <LogSkeleton />
          ) : (
            <FoodLog entries={log} onRemove={handleRemove} />
          )}
        </section>
      </div>

      {/* ── Servings modal ── */}
      {selectedFood && (
        <AddServingsModal
          food={selectedFood}
          defaultMeal={activeMeal}
          onConfirm={handleConfirmAdd}
          onClose={() => setSelectedFood(null)}
        />
      )}
    </main>
  );
}

/* ─── Sub-components ─── */

const MEAL_OPTIONS: { key: MealCategory; label: string; icon: string }[] = [
  { key: "breakfast", label: "Breakfast", icon: "☀️" },
  { key: "lunch", label: "Lunch", icon: "🌤️" },
  { key: "dinner", label: "Dinner", icon: "🌙" },
  { key: "snack", label: "Snack", icon: "🍎" },
];

function MealPill({
  meal,
  onChange,
}: {
  meal: MealCategory;
  onChange: (m: MealCategory) => void;
}) {
  const [open, setOpen] = useState(false);
  const cfg = MEAL_OPTIONS.find((o) => o.key === meal)!;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 text-xs font-semibold text-ink-muted bg-surface border border-app-border px-3 py-1.5 rounded-full hover:border-primary/50 hover:text-primary transition-colors"
      >
        <span>{cfg.icon}</span>
        <span>{cfg.label}</span>
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden className="text-ink-faint">
          <path d="M2 3.5l3 3 3-3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-1.5 z-20 bg-surface border border-app-border rounded-xl shadow-card-md overflow-hidden w-36 animate-fade-in">
            {MEAL_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                onClick={() => { onChange(opt.key); setOpen(false); }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium transition-colors ${
                  opt.key === meal
                    ? "bg-primary-muted text-primary"
                    : "text-ink hover:bg-surface-warm"
                }`}
              >
                <span className="text-sm">{opt.icon}</span>
                {opt.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

interface TabButtonProps {
  active: boolean;
  onClick: () => void;
  icon: string;
  label: string;
  ai?: boolean;
}

function TabButton({ active, onClick, icon, label, ai }: TabButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
        active
          ? ai
            ? "bg-violet-600 text-white shadow-sm"
            : "bg-primary text-white shadow-sm"
          : "text-ink-muted hover:text-ink hover:bg-surface-warm"
      }`}
    >
      <span className="text-base leading-none">{icon}</span>
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

function LogSkeleton() {
  return (
    <div className="space-y-2 animate-pulse">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="flex items-center gap-3 bg-surface rounded-xl border border-app-border px-4 py-3"
        >
          <div className="w-12 h-8 bg-surface-warm rounded-lg flex-shrink-0" />
          <div className="w-px h-8 bg-app-border flex-shrink-0" />
          <div className="flex-1 space-y-1.5">
            <div className="h-3 bg-surface-warm rounded-full w-2/3" />
            <div className="h-2.5 bg-surface-warm rounded-full w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}
