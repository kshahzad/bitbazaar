import { NextResponse } from "next/server";
import { extractText } from "@bidbazaar/core/ocr";

// Tesseract needs the Node.js runtime (not Edge). OCR can take a few seconds.
export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    const text = await extractText(buffer);
    return NextResponse.json({ text });
  } catch (e) {
    console.error("OCR error", e);
    return NextResponse.json(
      { error: "OCR failed. Try a clearer image or paste the text." },
      { status: 500 },
    );
  }
}
