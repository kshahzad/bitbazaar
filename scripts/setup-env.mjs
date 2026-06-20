// Generates .env files from .env.example with an absolute SQLite path so the
// Prisma CLI, the seed script and the Next.js runtime all use the SAME database
// regardless of which directory a command is run from. Safe to re-run: it only
// creates files that don't already exist.
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const examplePath = resolve(root, ".env.example");

if (!existsSync(examplePath)) {
  console.error("✗ .env.example not found at repo root.");
  process.exit(1);
}

// Absolute path to the dev SQLite DB (forward slashes for cross-platform URLs).
const dbAbs = resolve(root, "packages/db/prisma/dev.db").split("\\").join("/");

const template = readFileSync(examplePath, "utf8").replace(
  /^DATABASE_URL=.*$/m,
  `DATABASE_URL="file:${dbAbs}"`,
);

// Every place a tool might look for env vars.
const targets = [
  resolve(root, ".env"),
  resolve(root, "apps/web/.env"),
  resolve(root, "packages/db/.env"),
];

let created = 0;
for (const t of targets) {
  if (existsSync(t)) {
    console.log(`• kept existing ${t.replace(root, ".")}`);
    continue;
  }
  writeFileSync(t, template);
  created++;
  console.log(`✓ created ${t.replace(root, ".")}`);
}

console.log(
  created
    ? `\nDone. DATABASE_URL → file:${dbAbs}`
    : "\nAll .env files already present — nothing to do.",
);
