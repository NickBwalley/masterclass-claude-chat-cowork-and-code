import { NextRequest, NextResponse } from "next/server";
import { getNutritionFromText } from "@/lib/gemini";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body?.query || typeof body.query !== "string") {
    return NextResponse.json({ error: "query is required" }, { status: 400 });
  }

  try {
    const result = await getNutritionFromText(body.query.trim());
    return NextResponse.json(result);
  } catch (err: unknown) {
    if (err && typeof err === "object" && "isUserError" in err) {
      return NextResponse.json(
        { error: (err as unknown as { message: string }).message },
        { status: 400 }
      );
    }
    if (err instanceof Error && err.message === "GEMINI_API_KEY is not set") {
      return NextResponse.json({ error: "Server configuration error" }, { status: 500 });
    }
    return NextResponse.json({ error: "Unexpected response from AI" }, { status: 500 });
  }
}
