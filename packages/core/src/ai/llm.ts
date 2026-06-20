import type {
  AIProvider,
  CategoryType,
  ClassificationResult,
  ExistingCategory,
  ParsedItem,
} from "../types.js";
import { HeuristicProvider, slugify } from "./heuristic.js";

const heuristic = new HeuristicProvider();

export type ChatFn = (system: string, user: string) => Promise<string>;

/** Best-effort extraction of the first JSON value from an LLM response. */
export function extractJson<T>(raw: string): T | null {
  if (!raw) return null;
  // Strip ```json fences if present.
  const cleaned = raw.replace(/```(?:json)?/gi, "").trim();
  const start = cleaned.search(/[[{]/);
  if (start === -1) return null;
  const open = cleaned[start]!;
  const close = open === "[" ? "]" : "}";
  let depth = 0;
  for (let i = start; i < cleaned.length; i++) {
    if (cleaned[i] === open) depth++;
    else if (cleaned[i] === close) {
      depth--;
      if (depth === 0) {
        try {
          return JSON.parse(cleaned.slice(start, i + 1)) as T;
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

const PARSE_SYSTEM =
  "You extract shopping-list items from messy text (English or Urdu). " +
  "Return ONLY a JSON array. Each element: " +
  '{"name": string (the product, singular, normalized), "quantity": string|null, "rawLine": string}. ' +
  "Ignore prices and notes. No prose.";

const CLASSIFY_SYSTEM =
  "You are a marketplace categorization engine. Given an item/service and a list " +
  "of existing categories, pick the best existing category OR propose a new one. " +
  'Return ONLY JSON: {"categoryName": string, "isNew": boolean, "confidence": number 0..1, ' +
  '"description": string|null, "parentName": string|null}. No prose.';

/**
 * Wraps any chat function as an AIProvider, with automatic fallback to the
 * offline heuristic provider whenever the model errors or returns junk.
 */
export class LLMProvider implements AIProvider {
  name: string;
  private chat: ChatFn;

  constructor(name: string, chat: ChatFn) {
    this.name = name;
    this.chat = chat;
  }

  async parseShoppingList(rawText: string): Promise<ParsedItem[]> {
    try {
      const out = await this.chat(PARSE_SYSTEM, rawText);
      const arr = extractJson<Array<{ name: string; quantity?: string | null; rawLine?: string }>>(out);
      if (!arr || !Array.isArray(arr) || arr.length === 0) {
        return heuristic.parseShoppingList(rawText);
      }
      return arr
        .filter((x) => x && x.name)
        .map((x) => ({
          rawLine: x.rawLine || x.name,
          name: x.name,
          quantity: x.quantity ?? undefined,
          normalizedName: x.name.toLowerCase(),
        }));
    } catch {
      return heuristic.parseShoppingList(rawText);
    }
  }

  async classify(input: {
    text: string;
    type: CategoryType;
    existing: ExistingCategory[];
  }): Promise<ClassificationResult> {
    try {
      const existingNames = input.existing
        .filter((c) => c.type === input.type)
        .map((c) => c.name);
      const user =
        `Item/Service: "${input.text}"\nType: ${input.type}\n` +
        `Existing categories: ${JSON.stringify(existingNames)}`;
      const out = await this.chat(CLASSIFY_SYSTEM, user);
      const j = extractJson<{
        categoryName: string;
        isNew: boolean;
        confidence?: number;
        description?: string | null;
        parentName?: string | null;
      }>(out);
      if (!j || !j.categoryName) return heuristic.classify(input);

      const matched = input.existing.find(
        (c) =>
          c.type === input.type &&
          c.name.toLowerCase() === j.categoryName.toLowerCase(),
      );
      const isNew = j.isNew && !matched;
      const slug = matched ? matched.slug : slugify(j.categoryName);
      return {
        categoryName: matched ? matched.name : j.categoryName,
        slug,
        confidence: typeof j.confidence === "number" ? j.confidence : 0.8,
        isNew,
        suggestion: isNew
          ? {
              name: j.categoryName,
              slug,
              type: input.type,
              description: j.description ?? undefined,
              parentName: j.parentName ?? undefined,
              aiGenerated: true,
            }
          : undefined,
      };
    } catch {
      return heuristic.classify(input);
    }
  }
}
