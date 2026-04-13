import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.toLowerCase() ?? "";

  const db = getDb();
  const rows = db
    .prepare(
      "SELECT id, name, serving_size, calories, protein, carbs, fat FROM foods ORDER BY name"
    )
    .all() as {
    id: string;
    name: string;
    serving_size: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  }[];

  const foods = rows
    .filter((r) => !q || r.name.toLowerCase().includes(q))
    .map((r) => ({
      id: r.id,
      name: r.name,
      servingSize: r.serving_size,
      calories: r.calories,
      protein: r.protein,
      carbs: r.carbs,
      fat: r.fat,
    }));

  return NextResponse.json(foods);
}
