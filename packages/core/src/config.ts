/**
 * Central, env-driven configuration for all pluggable providers.
 * Every provider has an offline / no-key default so the platform runs
 * out of the box, then scales up to FOSS or cloud services in production.
 */
function env(key: string, fallback = ""): string {
  return (typeof process !== "undefined" && process.env?.[key]) || fallback;
}

export const config = {
  ai: {
    provider: env("AI_PROVIDER", "heuristic") as
      | "heuristic"
      | "ollama"
      | "openai",
    ollama: {
      baseUrl: env("OLLAMA_BASE_URL", "http://localhost:11434"),
      model: env("OLLAMA_MODEL", "llama3.2"),
    },
    openai: {
      apiKey: env("OPENAI_API_KEY"),
      model: env("OPENAI_MODEL", "gpt-4o-mini"),
    },
  },
  ocr: {
    provider: env("OCR_PROVIDER", "tesseract"),
    langs: env("OCR_LANGS", "eng+urd"),
  },
  search: {
    provider: env("SEARCH_PROVIDER", "memory") as "memory" | "meilisearch",
    meili: {
      host: env("MEILISEARCH_HOST", "http://localhost:7700"),
      apiKey: env("MEILISEARCH_API_KEY"),
    },
  },
  whatsapp: {
    provider: env("WHATSAPP_PROVIDER", "link") as "link" | "cloud",
    phoneId: env("WHATSAPP_PHONE_ID"),
    token: env("WHATSAPP_TOKEN"),
  },
  payments: {
    provider: env("PAYMENT_PROVIDER", "ledger") as "ledger" | "stripe",
    stripeSecret: env("STRIPE_SECRET_KEY"),
  },
} as const;

export type AppConfig = typeof config;
