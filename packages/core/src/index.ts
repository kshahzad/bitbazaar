// Barrel export for @bidbazaar/core.
// NOTE: consumers that must stay lightweight (e.g. React Native) should import
// the focused subpaths instead, e.g. `@bidbazaar/core/types`,
// `@bidbazaar/core/whatsapp`, `@bidbazaar/core/ranking`.

export * from "./types.js";
export { config } from "./config.js";
export * from "./ranking.js";
export * from "./ai/index.js";
export * from "./messaging/whatsapp.js";
export * from "./payments/escrow.js";
export * from "./search/index.js";
// OCR is intentionally NOT re-exported here to avoid pulling tesseract.js into
// non-OCR code paths. Import it directly: `@bidbazaar/core/ocr`.
