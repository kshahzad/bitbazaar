import { NextResponse } from "next/server";

/** JSON response with permissive CORS so the Expo mobile app (any origin) can read it. */
export function json(data: unknown, init?: ResponseInit) {
  const res = NextResponse.json(data, init);
  res.headers.set("Access-Control-Allow-Origin", "*");
  res.headers.set("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
  return res;
}

export function preflight() {
  return json({ ok: true });
}
