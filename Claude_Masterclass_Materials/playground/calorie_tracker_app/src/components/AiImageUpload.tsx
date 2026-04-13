"use client";

import { useState, useRef, useCallback } from "react";
import type { NutritionResult } from "@/lib/types";

interface Props {
  onAdd: (result: NutritionResult) => Promise<void>;
}

export default function AiImageUpload({ onAdd }: Props) {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<NutritionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setError("Image must be under 4 MB.");
      return;
    }
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    setImageFile(file);
    setImageUrl(URL.createObjectURL(file));
    setResult(null);
    setError(null);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) selectFile(file);
    e.target.value = "";
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) selectFile(file);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => setDragOver(false);

  const analyze = async () => {
    if (!imageFile || loading) return;
    setLoading(true);
    setResult(null);
    setError(null);

    try {
      const form = new FormData();
      form.append("image", imageFile);
      const r = await fetch("/api/analyze/image", { method: "POST", body: form });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error ?? "Something went wrong");
      setResult(data as NutritionResult);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async () => {
    if (!result || adding) return;
    setAdding(true);
    try {
      await onAdd(result);
      reset();
    } finally {
      setAdding(false);
    }
  };

  const reset = () => {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    setImageFile(null);
    setImageUrl(null);
    setResult(null);
    setError(null);
  };

  // Empty state: upload area
  if (!imageFile) {
    return (
      <div>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileInput}
          className="sr-only"
          aria-label="Upload meal photo"
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`w-full rounded-xl border-2 border-dashed px-6 py-10 flex flex-col items-center gap-3 transition-all cursor-pointer ${
            dragOver
              ? "border-violet-400 bg-violet-50"
              : "border-gray-200 bg-white hover:border-violet-300 hover:bg-violet-50/40"
          }`}
        >
          <div className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl transition-colors ${
            dragOver ? "bg-violet-100" : "bg-gray-100"
          }`}>
            📷
          </div>
          <div className="text-center">
            <p className="font-semibold text-gray-700 text-sm">
              {dragOver ? "Drop to analyze" : "Upload a meal photo"}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Click to browse or drag & drop · up to 4 MB
            </p>
          </div>
        </button>

        {error && (
          <div className="mt-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600 flex items-center gap-2">
            <span>⚠</span>
            <span>{error}</span>
          </div>
        )}
      </div>
    );
  }

  // Image selected state
  return (
    <div className="space-y-3">
      {/* Image preview + result side by side when result available */}
      <div className={`rounded-xl overflow-hidden border border-gray-100 bg-white ${result ? "grid grid-cols-2 gap-0" : ""}`}>
        {/* Preview */}
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl!}
            alt="Meal photo"
            className={`w-full object-cover ${result ? "h-full min-h-[180px]" : "max-h-64"}`}
          />
          {loading && (
            <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center gap-3">
              <div className="w-10 h-10 rounded-full border-3 border-white/30 border-t-white animate-spin" style={{ borderWidth: 3 }} />
              <p className="text-white text-xs font-medium">Analyzing…</p>
            </div>
          )}
        </div>

        {/* Result panel */}
        {result && (
          <div className="bg-gradient-to-br from-violet-50 to-white p-4 flex flex-col justify-between">
            <div>
              <span className="inline-flex text-xs bg-violet-100 text-violet-700 px-2 py-0.5 rounded-full font-medium mb-2">
                AI estimate
              </span>
              <p className="font-semibold text-gray-900 text-sm leading-tight">{result.name}</p>
              <p className="text-xs text-gray-400 mt-0.5 mb-3">{result.servingSize}</p>

              <div className="space-y-1.5 text-xs">
                <MacroRow label="Calories" value={`${Math.round(result.calories)} kcal`} className="text-gray-900 font-bold" />
                <MacroRow label="Protein" value={`${Math.round(result.protein * 10) / 10}g`} className="text-blue-600 font-semibold" />
                <MacroRow label="Carbs" value={`${Math.round(result.carbs * 10) / 10}g`} className="text-amber-600 font-semibold" />
                <MacroRow label="Fat" value={`${Math.round(result.fat * 10) / 10}g`} className="text-rose-600 font-semibold" />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Error */}
      {error && !loading && (
        <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 flex items-start gap-3">
          <span className="text-red-400 flex-shrink-0">⚠</span>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-red-700 font-medium">Couldn&apos;t identify that food</p>
            <p className="text-xs text-red-500 mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex gap-2">
        <button
          onClick={reset}
          disabled={loading || adding}
          className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-500 text-sm font-medium hover:bg-gray-50 disabled:opacity-40 transition"
        >
          {result ? "Try another" : "Remove"}
        </button>

        {!result ? (
          <button
            onClick={analyze}
            disabled={loading}
            className="flex-1 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 disabled:opacity-40 transition flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <SpinnerIcon />
                <span>Analyzing…</span>
              </>
            ) : (
              <>
                <SparkleIcon />
                <span>Analyze Photo</span>
              </>
            )}
          </button>
        ) : (
          <button
            onClick={handleAdd}
            disabled={adding}
            className="flex-1 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 disabled:opacity-50 transition"
          >
            {adding ? "Adding…" : "Add to Log"}
          </button>
        )}
      </div>
    </div>
  );
}

function MacroRow({ label, value, className }: { label: string; value: string; className: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-gray-400">{label}</span>
      <span className={className}>{value}</span>
    </div>
  );
}

function SparkleIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 15 15" fill="none" aria-hidden>
      <path d="M7.5 0L8.5 5.5L14 6.5L8.5 7.5L7.5 13L6.5 7.5L1 6.5L6.5 5.5L7.5 0Z" fill="currentColor" opacity="0.9" />
    </svg>
  );
}

function SpinnerIcon() {
  return (
    <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}
