// Framework-agnostic shared types used by web, mobile and the adapters.

export type CategoryType = "PRODUCT" | "SERVICE";

export interface ParsedItem {
  rawLine: string;
  name: string;
  quantity?: string;
  normalizedName: string;
}

export interface ExistingCategory {
  name: string;
  slug: string;
  type: CategoryType;
}

export interface CategorySuggestion {
  name: string;
  slug: string;
  type: CategoryType;
  description?: string;
  parentName?: string;
  aiGenerated: boolean;
}

export interface ClassificationResult {
  /** Resolved category name (existing or newly suggested). */
  categoryName: string;
  slug: string;
  confidence: number; // 0..1
  /** True when no existing category matched and a new one is suggested. */
  isNew: boolean;
  suggestion?: CategorySuggestion;
}

export interface AIProvider {
  name: string;
  parseShoppingList(rawText: string): Promise<ParsedItem[]>;
  classify(input: {
    text: string;
    type: CategoryType;
    existing: ExistingCategory[];
  }): Promise<ClassificationResult>;
}

// ── Seller ranking (UC-04) ─────────────────────────────────────────────────
export interface RankableSeller {
  sellerId: string;
  sellerName: string;
  productId: string;
  productTitle: string;
  price: number;
  rating: number; // 0..5
  deliveryDays: number;
}

export interface RankedSeller extends RankableSeller {
  score: number; // 0..100
  breakdown: { price: number; rating: number; delivery: number };
}

// ── Lightweight DTOs shared with the mobile client ──────────────────────────
export interface UserDTO {
  id: string;
  name: string;
  role: string;
  city?: string | null;
  rating?: number;
  companyName?: string | null;
}

export interface ProductDTO {
  id: string;
  title: string;
  price: number;
  currency: string;
  deliveryDays: number;
  region?: string | null;
  sellerName?: string;
  categoryName?: string | null;
}

export interface ServiceRequestDTO {
  id: string;
  title: string;
  description: string;
  city?: string | null;
  budget?: number | null;
  status: string;
  categoryName?: string | null;
  bidCount?: number;
}
