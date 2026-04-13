import { NextRequest, NextResponse } from "next/server";
import { getNutritionFromImage } from "@/lib/gemini";

const MAX_BYTES = 4 * 1024 * 1024; // 4 MB

export async function POST(req: NextRequest) {
  const formData = await req.formData().catch(() => null);
  const file = formData?.get("image");

  if (!file || !(file instanceof Blob)) {
    return NextResponse.json({ error: "image file is required" }, { status: 400 });
  }
  if (!file.type.startsWith("image/")) {
    return NextResponse.json({ error: "File must be an image" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "Image too large (max 4 MB)" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  try {
    const result = await getNutritionFromImage(buffer, file.type);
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
