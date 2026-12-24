import { NextRequest, NextResponse } from "next/server";
import { createDemoPrompt } from "@/services/demo-service";
import { validateSlug } from "@/lib/demo-slug";
import { isDemosApiAuthorized } from "@/lib/demos-auth";
import { isDemoTemplate } from "@/data/demo-templates";

// GET /api/demos/prompt?leadId=<uuid>&template=kuafor[&slug=svd-kuafor] → { prompt, warning }
// Every call costs one Google Places request (hours and reviews).

export async function GET(req: NextRequest) {
  if (!isDemosApiAuthorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const params = req.nextUrl.searchParams;
  const leadId = params.get("leadId");
  const template = params.get("template");
  const slug = params.get("slug") || undefined;
  if (!leadId || (slug && validateSlug(slug))) {
    return NextResponse.json({ error: "leadId is required and slug must be valid" }, { status: 400 });
  }
  if (!isDemoTemplate(template)) {
    return NextResponse.json({ error: `Unknown template: ${template}` }, { status: 400 });
  }

  try {
    return NextResponse.json(await createDemoPrompt(leadId, template, slug));
  } catch (error: unknown) {
    return NextResponse.json({ error: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}
