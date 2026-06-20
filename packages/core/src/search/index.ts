import { config } from "../config.js";

export interface SearchDoc {
  id: string;
  [k: string]: unknown;
}

/**
 * Lightweight, dependency-free ranked search over an in-memory array.
 * Good enough for dev and small catalogs; for production set
 * SEARCH_PROVIDER=meilisearch and use `meiliSearch()` below.
 */
export function memorySearch<T extends SearchDoc>(
  docs: T[],
  query: string,
  fields: (keyof T)[],
): T[] {
  const q = query.trim().toLowerCase();
  if (!q) return docs;
  const terms = q.split(/\s+/);

  return docs
    .map((doc) => {
      const hay = fields
        .map((f) => String(doc[f] ?? ""))
        .join(" ")
        .toLowerCase();
      let score = 0;
      for (const term of terms) {
        if (hay.includes(term)) score += hay === term ? 5 : hay.startsWith(term) ? 3 : 1;
      }
      return { doc, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.doc);
}

// ── Meilisearch (FOSS) REST adapter ─────────────────────────────────────────
function meiliHeaders() {
  const h: Record<string, string> = { "Content-Type": "application/json" };
  if (config.search.meili.apiKey) h.Authorization = `Bearer ${config.search.meili.apiKey}`;
  return h;
}

export async function meiliIndex(indexName: string, docs: SearchDoc[]): Promise<void> {
  await fetch(`${config.search.meili.host}/indexes/${indexName}/documents`, {
    method: "POST",
    headers: meiliHeaders(),
    body: JSON.stringify(docs),
  });
}

export async function meiliSearch<T = SearchDoc>(
  indexName: string,
  query: string,
  limit = 20,
): Promise<T[]> {
  const res = await fetch(`${config.search.meili.host}/indexes/${indexName}/search`, {
    method: "POST",
    headers: meiliHeaders(),
    body: JSON.stringify({ q: query, limit }),
  });
  if (!res.ok) throw new Error(`Meilisearch error ${res.status}`);
  const data = (await res.json()) as { hits: T[] };
  return data.hits;
}

export function isMeiliEnabled() {
  return config.search.provider === "meilisearch";
}
