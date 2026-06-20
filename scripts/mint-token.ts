// Dev helper: mint a valid bb_session JWT for a demo user so we can test
// authenticated routes from the command line. Usage: tsx scripts/mint-token.ts
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { SignJWT } from "jose";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function parseEnv(p: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of readFileSync(p, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z_]+)=(.*)$/);
    if (m) out[m[1]!] = m[2]!.replace(/^"|"$/g, "");
  }
  return out;
}

async function main() {
  const env = parseEnv(resolve(root, "apps/web/.env"));
  process.env.DATABASE_URL = env.DATABASE_URL;
  const secret = new TextEncoder().encode(env.AUTH_SECRET || "dev-only-insecure-secret");

  const { PrismaClient } = await import("@prisma/client");
  const prisma = new PrismaClient();
  const user = await prisma.user.findFirst({ where: { email: "sellera@bidbazaar.app" } });
  if (!user) throw new Error("demo user not found — seed first");

  const token = await new SignJWT({ uid: user.id })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("1d")
    .sign(secret);

  console.log(token);
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
