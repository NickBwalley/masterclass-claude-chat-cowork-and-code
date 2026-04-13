"use client";

import type { DailyTotals } from "@/lib/types";

interface Props {
  totals: DailyTotals;
  goal?: number;
}

const RING = 156;
const STROKE = 13;
const RADIUS = (RING - STROKE) / 2;
const CIRC = 2 * Math.PI * RADIUS;

export default function DailySummary({ totals, goal = 2000 }: Props) {
  const eaten = Math.round(totals.calories);
  const rawPct = (totals.calories / goal) * 100;
  const pct = Math.min(100, rawPct);
  const remaining = goal - totals.calories;
  const isOver = remaining < 0;

  const dashOffset = CIRC * (1 - pct / 100);
  const ringColor =
    rawPct >= 100 ? "#C0392B" : rawPct >= 80 ? "#E07A30" : "#2D6A4F";

  return (
    <div className="bg-surface rounded-2xl shadow-card p-6">
      <div className="flex flex-col sm:flex-row items-center gap-6 sm:gap-8">
        {/* Calorie ring */}
        <div className="relative flex-shrink-0">
          <svg
            width={RING}
            height={RING}
            style={{ transform: "rotate(-90deg)" }}
            aria-hidden
          >
            {/* Track */}
            <circle
              cx={RING / 2}
              cy={RING / 2}
              r={RADIUS}
              fill="none"
              stroke="#E5E2D9"
              strokeWidth={STROKE}
            />
            {/* Progress arc */}
            <circle
              cx={RING / 2}
              cy={RING / 2}
              r={RADIUS}
              fill="none"
              stroke={ringColor}
              strokeWidth={STROKE}
              strokeLinecap="round"
              strokeDasharray={`${CIRC}`}
              strokeDashoffset={`${dashOffset}`}
              className="ring-progress"
            />
          </svg>
          {/* Center label */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span
              className="font-display font-bold leading-none"
              style={{ fontSize: "1.6rem", color: "#1C1C1E" }}
            >
              {eaten.toLocaleString()}
            </span>
            <span className="text-xs text-ink-muted mt-0.5 font-medium">kcal</span>
          </div>
        </div>

        {/* Right: stats */}
        <div className="flex-1 w-full text-center sm:text-left">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-ink-faint mb-1">
            Today&apos;s Calories
          </p>
          <p className="font-display font-bold text-4xl text-ink leading-none">
            {eaten.toLocaleString()}
          </p>
          <p className="text-sm text-ink-muted mt-1">
            of{" "}
            <span className="font-semibold text-ink">{goal.toLocaleString()}</span>{" "}
            kcal goal
          </p>

          <p
            className="text-sm font-semibold mt-2"
            style={{ color: isOver ? "#C0392B" : "#2D6A4F" }}
          >
            {isOver
              ? `${Math.round(Math.abs(remaining))} kcal over goal`
              : `${Math.round(remaining)} kcal remaining`}
          </p>

          {/* Thin progress bar */}
          <div className="mt-3 h-1.5 bg-app-border rounded-full overflow-hidden">
            <div
              className="h-full rounded-full ring-progress"
              style={{ width: `${pct}%`, backgroundColor: ringColor }}
            />
          </div>
          <p className="text-[11px] text-ink-faint mt-1.5 text-right">
            {Math.round(rawPct)}% of goal
          </p>
        </div>
      </div>

      {/* Macros */}
      <div className="mt-5 pt-5 border-t border-app-border grid grid-cols-3 divide-x divide-app-border">
        <MacroItem label="Protein" value={totals.protein} dotColor="#3B82F6" />
        <MacroItem label="Carbs" value={totals.carbs} dotColor="#F59E0B" />
        <MacroItem label="Fat" value={totals.fat} dotColor="#EF4444" />
      </div>
    </div>
  );
}

function MacroItem({
  label,
  value,
  dotColor,
}: {
  label: string;
  value: number;
  dotColor: string;
}) {
  return (
    <div className="flex flex-col items-center py-1 px-2 gap-1">
      <div
        className="w-6 h-1 rounded-full"
        style={{ backgroundColor: dotColor }}
        aria-hidden
      />
      <p className="font-display font-bold text-xl text-ink leading-none">
        {Math.round(value * 10) / 10}
        <span className="text-xs font-normal text-ink-muted ml-0.5">g</span>
      </p>
      <p className="text-[11px] font-medium text-ink-muted uppercase tracking-wide">
        {label}
      </p>
    </div>
  );
}
