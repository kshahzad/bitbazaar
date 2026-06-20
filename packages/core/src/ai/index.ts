import { config } from "../config.js";
import type {
  AIProvider,
  ClassificationResult,
  ExistingCategory,
  ParsedItem,
} from "../types.js";
import { HeuristicProvider } from "./heuristic.js";
import { createOllamaProvider } from "./ollama.js";
import { createOpenAIProvider } from "./openai.js";

export { HeuristicProvider, slugify } from "./heuristic.js";
export { findKeywordCategory } from "./keywords.js";

let cached: AIProvider | null = null;

export function getAIProvider(): AIProvider {
  if (cached) return cached;
  switch (config.ai.provider) {
    case "ollama":
      cached = createOllamaProvider();
      break;
    case "openai":
      cached = createOpenAIProvider();
      break;
    default:
      cached = new HeuristicProvider();
  }
  return cached;
}

/** UC-02: parse a raw (OCR'd or typed) shopping list into structured items. */
export function parseShoppingList(rawText: string): Promise<ParsedItem[]> {
  return getAIProvider().parseShoppingList(rawText);
}

/** UC-03: categorize a product, matching existing categories or proposing one. */
export function classifyProduct(
  name: string,
  existing: ExistingCategory[],
): Promise<ClassificationResult> {
  return getAIProvider().classify({ text: name, type: "PRODUCT", existing });
}

/** UC-22: categorize a service request. */
export function classifyService(
  text: string,
  existing: ExistingCategory[],
): Promise<ClassificationResult> {
  return getAIProvider().classify({ text, type: "SERVICE", existing });
}
