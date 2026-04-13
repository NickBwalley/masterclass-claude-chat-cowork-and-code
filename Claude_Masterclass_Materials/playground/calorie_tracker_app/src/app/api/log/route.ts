import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(request: NextRequest) {
  const date = request.nextUrl.searchParams.get("date");
  if (!date) return NextResponse.json({ error: "date required" }, { status: 400 });

  const db = getDb();
  const rows = db
    .prepare(
      `SELECT id, food_id, food_name, date, servings, calories, protein, carbs, fat, meal, added_at
       FROM food_log WHERE date = ? ORDER BY added_at ASC`
    )
    .all(date) as {
    id: number;
    food_id: string;
    food_name: string;
    date: string;
    servings: number;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    meal: string;
    added_at: string;
  }[];

  const entries = rows.map((r) => ({
    id: r.id,
    foodId: r.food_id,
    foodName: r.food_name,
    date: r.date,
    servings: r.servings,
    calories: r.calories,
    protein: r.protein,
    carbs: r.carbs,
    fat: r.fat,
    meal: r.meal || "breakfast",
    addedAt: r.added_at,
  }));

  return NextResponse.json(entries);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { foodId, foodName, date, servings, calories, protein, carbs, fat, meal } = body;

  if (!foodId || !date || servings == null) {
    return NextResponse.json({ error: "missing fields" }, { status: 400 });
  }

  const mealValue = meal || "breakfast";

  const db = getDb();
  const result = db
    .prepare(
      `INSERT INTO food_log (food_id, food_name, date, servings, calories, protein, carbs, fat, meal)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(foodId, foodName, date, servings, calories, protein, carbs, fat, mealValue);

  const entry = db
    .prepare("SELECT * FROM food_log WHERE id = ?")
    .get(result.lastInsertRowid) as {
    id: number;
    food_id: string;
    food_name: string;
    date: string;
    servings: number;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    meal: string;
    added_at: string;
  };

  return NextResponse.json({
    id: entry.id,
    foodId: entry.food_id,
    foodName: entry.food_name,
    date: entry.date,
    servings: entry.servings,
    calories: entry.calories,
    protein: entry.protein,
    carbs: entry.carbs,
    fat: entry.fat,
    meal: entry.meal,
    addedAt: entry.added_at,
  });
}
