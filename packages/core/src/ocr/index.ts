import { config } from "../config.js";

export type OCRInput = Buffer | Uint8Array | string; // buffer, file path, URL or data-URL

/**
 * Extract text from an image (UC-02). Uses Tesseract.js — a fully open-source,
 * locally-running OCR engine. Supports English + Urdu out of the box.
 *
 * tesseract.js is imported dynamically so it (and its WASM/worker) only load
 * when OCR is actually invoked, keeping cold imports cheap.
 */
export async function extractText(
  input: OCRInput,
  opts?: { langs?: string; onProgress?: (p: number) => void },
): Promise<string> {
  const langs = opts?.langs ?? config.ocr.langs ?? "eng";

  const { createWorker } = await import("tesseract.js");
  const worker = await createWorker(langs, undefined, {
    logger: opts?.onProgress
      ? (m: { status: string; progress: number }) => {
          if (m.status === "recognizing text") opts.onProgress?.(m.progress);
        }
      : undefined,
  });

  try {
    const image =
      input instanceof Uint8Array ? Buffer.from(input) : (input as string | Buffer);
    const {
      data: { text },
    } = await worker.recognize(image);
    return text.trim();
  } finally {
    await worker.terminate();
  }
}
