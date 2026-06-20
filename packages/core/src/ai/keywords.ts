import type { CategoryType } from "../types.js";

interface KeywordEntry {
  match: string[]; // lowercase substrings to look for
  name: string; // canonical category name
  type: CategoryType;
  parentName?: string;
  description?: string;
}

// Ordered most-specific first so multi-word matches win over generic ones.
const ENTRIES: KeywordEntry[] = [
  // ── Services ──────────────────────────────────────────────────────────────
  { match: ["ac repair", "air condition", "hvac", "cooling", "heating", "a/c"], name: "HVAC Technician", type: "SERVICE", description: "Heating, ventilation & air-conditioning services." },
  { match: ["roof repair", "roofing", "roof leak", "roof"], name: "Roofing Contractor", type: "SERVICE", description: "Roof installation, repair & waterproofing." },
  { match: ["wiring", "electric", "electrician", "circuit", "switchboard", "fuse"], name: "Electrician", type: "SERVICE", description: "Electrical installation & repair." },
  { match: ["plumb", "pipe", "leak", "drain", "tap", "faucet", "sanitary"], name: "Plumber", type: "SERVICE", description: "Plumbing & sanitary services." },
  { match: ["tax", "audit", "bookkeep", "account", "ledger"], name: "Accountant", type: "SERVICE", description: "Accounting, tax & bookkeeping." },
  { match: ["legal", "lawyer", "contract review", "litigation", "advocate", "notary"], name: "Lawyer", type: "SERVICE", description: "Legal advice & representation." },
  { match: ["logo", "graphic", "ui design", "ux", "designer", "branding", "illustration"], name: "Designer", type: "SERVICE", description: "Graphic, UI/UX & brand design." },
  { match: ["paint", "painter", "whitewash"], name: "Painter", type: "SERVICE", description: "Painting & finishing." },
  { match: ["carpenter", "furniture repair", "woodwork"], name: "Carpenter", type: "SERVICE", description: "Carpentry & woodwork." },
  { match: ["clean", "housekeeping", "maid"], name: "Cleaning Services", type: "SERVICE", description: "Home & office cleaning." },

  // ── Products ──────────────────────────────────────────────────────────────
  { match: ["rice", "sugar", "flour", "atta", "salt", "oil", "ghee", "lentil", "daal", "pulse", "grocery", "tea", "spice", "biscuit"], name: "Grocery", type: "PRODUCT", description: "Everyday grocery & pantry items." },
  { match: ["milk", "yogurt", "yoghurt", "cheese", "butter", "cream", "dairy"], name: "Dairy", type: "PRODUCT", description: "Milk & dairy products." },
  { match: ["smart water bottle", "smart bottle", "smart home", "smart plug", "smart bulb", "iot"], name: "Smart Home Accessories", type: "PRODUCT", description: "Connected & smart home gadgets." },
  { match: ["phone", "laptop", "charger", "headphone", "earbud", "tablet", "electronic", "tv", "monitor", "cable", "battery"], name: "Electronics", type: "PRODUCT", description: "Consumer electronics." },
  { match: ["hammer", "screw", "drill", "nail", "wrench", "hardware", "tool", "paint bucket", "cement", "pipe fitting"], name: "Hardware", type: "PRODUCT", description: "Tools & hardware supplies." },
  { match: ["shirt", "trouser", "dress", "clothes", "garment", "fabric", "apparel"], name: "Apparel", type: "PRODUCT", description: "Clothing & apparel." },
  { match: ["chicken", "mutton", "beef", "meat", "fish"], name: "Meat & Poultry", type: "PRODUCT", description: "Fresh meat, poultry & fish." },
  { match: ["apple", "banana", "vegetable", "fruit", "onion", "potato", "tomato"], name: "Fruits & Vegetables", type: "PRODUCT", description: "Fresh produce." },
];

export interface KeywordMatch {
  name: string;
  type: CategoryType;
  parentName?: string;
  description?: string;
}

export function findKeywordCategory(
  text: string,
  type?: CategoryType,
): KeywordMatch | null {
  const t = text.toLowerCase();
  for (const e of ENTRIES) {
    if (type && e.type !== type) continue;
    if (e.match.some((m) => t.includes(m))) {
      return { name: e.name, type: e.type, parentName: e.parentName, description: e.description };
    }
  }
  return null;
}
