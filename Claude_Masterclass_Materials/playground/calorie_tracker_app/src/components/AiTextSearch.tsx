"use client";

import { useState, useRef } from "react";
import type { NutritionResult } from "@/lib/types";

interface Props {
  onAdd: (result: NutritionResult) => Promise<void>;
}

export default function AiTextSearch({ onAdd }: Props) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<NutritionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const analyze = async () => {
    const q = query.trim();
    if (!q || loading) return;
    setLoading(true);
    setResult(null);
    setError(null);

    try {
      const r = await fetch("/api/analyze/text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error ?? "Something went wrong");
      setResult(data as NutritionResult);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      analyze();
    }
  };

  const handleAdd = async () => {
    if (!result || adding) return;
    setAdding(true);
    try {
      await onAdd(result);
      setQuery("");
      setResult(null);
    } finally {
      setAdding(false);
    }
  };

  const reset = () => {
    setResult(null);
    setError(null);
    setTimeout(() => textareaRef.current?.focus(), 50);
  };

  return (
    <div className="space-y-4">
      {/* Input area */}
      <div className="relative">
        <textarea
          ref={textareaRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Describe what you ate… e.g. grilled chicken with rice and a side salad"
          rows={3}
          disabled={loading}
          className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent disabled:opacity-50 transition"
        />
        <div className="absolute bottom-3 right-3 flex items-center gap-2">
          {query.trim() && !loading && (
            <button
              onClick={() => setQuery("")}
              className="text-gray-300 hover:text-gray-500 text-xs transition"
            >
              clear
            </button>
          )}
        </div>
      </div>

      <button
        onClick={analyze}
        disabled={!query.trim() || loading}
        className="w-full py-2.5 rounded-xl bg-violet-600 text-white font-semibold text-sm hover:bg-violet-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <LoadingDots />
            <span>Analyzing…</span>
          </>
        ) : (
          <>
            <SparkleIcon />
            <span>Analyze with AI</span>
          </>
        )}
      </button>

      {/* Error state */}
      {error && (
        <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 flex items-start gap-3">
          <span className="text-red-400 mt-0.5 flex-shrink-0">⚠</span>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-red-700 font-medium">Couldn&apos;t identify that food</p>
            <p className="text-xs text-red-500 mt-0.5">{error}</p>
          </div>
          <button onClick={reset} className="text-xs text-red-400 hover:text-red-600 flex-shrink-0 transition">
            Try again
          </button>
        </div>
      )}

      {/* Result card */}
      {result && (
        <div className="rounded-xl border border-violet-100 bg-gradient-to-br from-violet-50 to-white overflow-hidden">
          {/* Header */}
          <div className="px-4 pt-4 pb-3 border-b border-violet-100">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-gray-900 text-sm leading-tight">{result.name}</p>
                <p className="text-xs text-gray-400 mt-0.5">{result.servingSize}</p>
              </div>
              <span className="flex-shrink-0 text-xs bg-violet-100 text-violet-700 px-2 py-0.5 rounded-full font-medium">
                AI estimate
              </span>
            </div>
          </div>

          {/* Macros */}
          <div className="px-4 py-3 grid grid-cols-4 gap-2 text-center text-xs">
            <div>
              <p className="font-bold text-gray-900 text-base">{Math.round(result.calories)}</p>
              <p className="text-gray-400 mt-0.5">kcal</p>
            </div>
            <div>
              <p className="font-bold text-blue-600 text-base">{Math.round(result.protein * 10) / 10}g</p>
              <p className="text-gray-400 mt-0.5">protein</p>
            </div>
            <div>
              <p className="font-bold text-amber-600 text-base">{Math.round(result.carbs * 10) / 10}g</p>
              <p className="text-gray-400 mt-0.5">carbs</p>
            </div>
            <div>
              <p className="font-bold text-rose-600 text-base">{Math.round(result.fat * 10) / 10}g</p>
              <p className="text-gray-400 mt-0.5">fat</p>
            </div>
          </div>

          {/* Actions */}
          <div className="px-4 pb-4 flex gap-2">
            <button
              onClick={reset}
              className="flex-1 py-2 rounded-lg border border-gray-200 text-gray-500 text-sm font-medium hover:bg-gray-50 transition"
            >
              Try again
            </button>
            <button
              onClick={handleAdd}
              disabled={adding}
              className="flex-1 py-2 rounded-lg bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 disabled:opacity-50 transition"
            >
              {adding ? "Adding…" : "Add to Log"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function LoadingDots() {
  return (
    <span className="flex gap-1 items-center" aria-hidden>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-white/70 animate-bounce"
          style={{ animationDelay: `${i * 0.15}s`, animationDuration: "0.8s" }}
        />
      ))}
    </span>
  );
}

function SparkleIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden>
      <path
        d="M7.5 0L8.5 5.5L14 6.5L8.5 7.5L7.5 13L6.5 7.5L1 6.5L6.5 5.5L7.5 0Z"
        fill="currentColor"
        opacity="0.9"
      />
    </svg>
  );
}
