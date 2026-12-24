import { NextRequest, NextResponse } from "next/server";
import { getDemoCandidates } from "@/services/demo-service";
import { isDemosApiAuthorized } from "@/lib/demos-auth";
import { isDemoTemplate } from "@/data/demo-templates";

// GET /api/demos/candidates?template=kuafor&limit=5 → { candidates: [...] }

const DEFAULT_LIMIT = 5;
const MAX_LIMIT = 50;

export async function GET(req: NextRequest) {
  if (!isDemosApiAuthorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const template = req.nextUrl.searchParams.get("template");
  if (!isDemoTemplate(template)) {
    return NextResponse.json({ error: `Unknown template: ${template}` }, { status: 400 });
  }
  const limit = Math.trunc(Number(req.nextUrl.searchParams.get("limit"))) || DEFAULT_LIMIT;

  try {
    const candidates = await getDemoCandidates(template, Math.min(MAX_LIMIT, Math.max(1, limit)));
    return NextResponse.json({ candidates });
  } catch (error: unknown) {
    return NextResponse.json({ error: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}
