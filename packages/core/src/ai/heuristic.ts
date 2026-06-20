import type {
  AIProvider,
  CategoryType,
  ClassificationResult,
  ExistingCategory,
  ParsedItem,
} from "../types.js";
import { findKeywordCategory } from "./keywords.js";

// A measurement/quantity unit that may directly follow a number, e.g. "2kg".
const LEADING_UNIT =
  /^(kg|kgs|g|gram|grams|gm|l|ltr|litre|liter|ml|dozen|doz|pcs?|pieces?|packs?|packets?|pkts?|boxes?|box|units?|bottles?|cans?|bags?)$/i;
// A packaging word that may trail the product name, e.g. "5 Milk Packs".
// Note: product-nouns like "bottle"/"can"/"bag" are intentionally excluded so
// names like "Smart Water Bottle" stay intact.
const TRAILING_PACK = /^(packs?|packets?|pkts?|pcs?|pieces?|boxes?|box|units?|dozen|doz)$/i;

function titleCase(s: string) {
  return s
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Parse a single free-text line like "2kg Rice" or "5 Milk Packs". */
function parseLine(line: string): ParsedItem | null {
  const rawLine = line.trim();
  if (!rawLine) return null;

  let quantity: string | undefined;
  let rest = rawLine;

  // Leading number, optionally followed by a real unit (e.g. "2kg", "5").
  const numMatch = rawLine.match(/^(\d+(?:\.\d+)?)\s*(.*)$/);
  if (numMatch) {
    const num = numMatch[1]!;
    const tail = numMatch[2] ?? "";
    const unitMatch = tail.match(/^([a-zA-Z]+)\b\s*(.*)$/);
    if (unitMatch && LEADING_UNIT.test(unitMatch[1]!)) {
      quantity = `${num}${unitMatch[1]!.toLowerCase()}`;
      rest = unitMatch[2] ?? "";
    } else {
      quantity = num;
      rest = tail;
    }
  }

  // Strip a trailing packaging word, e.g. "Milk Packs" -> "Milk".
  const words = rest.split(/\s+/).filter(Boolean);
  while (words.length > 1 && TRAILING_PACK.test(words[words.length - 1]!)) {
    const popped = words.pop()!;
    quantity = quantity ? `${quantity} ${popped.toLowerCase()}` : popped.toLowerCase();
  }

  const name = titleCase(words.join(" ") || rest);
  if (!name) return null;

  return {
    rawLine,
    name,
    quantity,
    normalizedName: name.toLowerCase(),
  };
}

export class HeuristicProvider implements AIProvider {
  name = "heuristic";

  async parseShoppingList(rawText: string): Promise<ParsedItem[]> {
    return rawText
      .split(/[\n;]+|,(?![^()]*\))/) // split on newlines, semicolons, commas
      .map(parseLine)
      .filter((x): x is ParsedItem => x !== null);
  }

  async classify(input: {
    text: string;
    type: CategoryType;
    existing: ExistingCategory[];
  }): Promise<ClassificationResult> {
    const text = input.text.trim();
    const lower = text.toLowerCase();
    const existing = input.existing.filter((c) => c.type === input.type);

    // 1) Direct match against an existing category name.
    const direct = existing.find(
      (c) =>
        lower === c.name.toLowerCase() ||
        lower.includes(c.name.toLowerCase()) ||
        c.name.toLowerCase().includes(lower),
    );
    if (direct) {
      return {
        categoryName: direct.name,
        slug: direct.slug,
        confidence: 0.95,
        isNew: false,
      };
    }

    // 2) Keyword dictionary -> canonical category.
    const kw = findKeywordCategory(text, input.type);
    if (kw) {
      const existsAlready = existing.find(
        (c) => c.name.toLowerCase() === kw.name.toLowerCase(),
      );
      if (existsAlready) {
        return {
          categoryName: existsAlready.name,
          slug: existsAlready.slug,
          confidence: 0.8,
          isNew: false,
        };
      }
      return {
        categoryName: kw.name,
        slug: slugify(kw.name),
        confidence: 0.7,
        isNew: true,
        suggestion: {
          name: kw.name,
          slug: slugify(kw.name),
          type: input.type,
          description: kw.description,
          parentName: kw.parentName,
          aiGenerated: false,
        },
      };
    }

    // 3) Fallback: propose a new category named from the input itself.
    const proposed = titleCase(text.split(/\s+/).slice(0, 3).join(" ")) || "Other";
    return {
      categoryName: proposed,
      slug: slugify(proposed),
      confidence: 0.3,
      isNew: true,
      suggestion: {
        name: proposed,
        slug: slugify(proposed),
        type: input.type,
        description: `Auto-suggested ${input.type.toLowerCase()} category.`,
        aiGenerated: false,
      },
    };
  }
}
