import { timingSafeEqual } from "node:crypto";
import { NextRequest } from "next/server";

/** Guards every /api/demos route: they are outside the login middleware and carry a bearer token instead. */
export function isDemosApiAuthorized(req: NextRequest): boolean {
  const expected = Buffer.from(process.env.DEMOS_API_TOKEN || "");
  const given = Buffer.from(req.headers.get("authorization")?.replace(/^Bearer /, "") || "");
  return expected.length > 0 && given.length === expected.length && timingSafeEqual(given, expected);
}
