import { NextRequest, NextResponse } from "next/server";
import { getDemos, markDemosDeleted, saveDemo } from "@/services/demo-service";
import { demoStage } from "@/lib/demo-views";
import { demoUrl, validateSlug } from "@/lib/demo-slug";
import { isDemosApiAuthorized } from "@/lib/demos-auth";
import { isDemoTemplate } from "@/data/demo-templates";
import { DemoPitch } from "@/types/demo";

// GET → { demos: [...] }: how every demo is doing, so the agent that builds new ones can learn from it.
export async function GET(req: NextRequest) {
  if (!isDemosApiAuthorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const demos = (await getDemos()).map((demo) => ({
      name: demo.name,
      template: demo.demo_template,
      district: demo.district,
      url: demo.demo_url,
      stage: demoStage(demo),
      status: demo.crm_status,
      createdAt: demo.demo_created_at,
      sentAt: demo.demo_sent_at,
      visits: demo.interest.visits,
      longestSeconds: demo.interest.longestSeconds,
      actions: demo.interest.strongActions,
      firstMessage: demo.demo_pitch?.short ?? null,
    }));
    return NextResponse.json({ demos });
  } catch (error: unknown) {
    return NextResponse.json({ error: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}

// POST is called by yaytech-demos/scripts/notify.mjs after a push or a cleanup.
//   { "action": "saved", "leadId": "<uuid>", "slug": "svd-pilates", "template": "pilates",
//     "pitch": { "name": "SVD Pilates", "short": "…", "detailed": "…", "ask": "…" } }   (pitch is optional)
//   { "action": "deleted", "slugs": ["svd-pilates"] }

function readPitch(input: unknown): DemoPitch | null {
  const { name, short, detailed, ask } = (input ?? {}) as Record<string, unknown>;
  if (typeof name !== "string" || typeof short !== "string" || typeof detailed !== "string") return null;
  return { name, short, detailed, ask: typeof ask === "string" && ask ? ask : null };
}

export async function POST(req: NextRequest) {
  if (!isDemosApiAuthorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: { action?: string; leadId?: string; slug?: string; template?: string; slugs?: string[]; pitch?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  try {
    if (body.action === "saved") {
      const { leadId, slug, template } = body;
      if (!leadId || !slug || validateSlug(slug)) {
        return NextResponse.json({ error: "leadId and a valid slug are required" }, { status: 400 });
      }
      if (!isDemoTemplate(template)) {
        return NextResponse.json({ error: `Unknown template: ${template}` }, { status: 400 });
      }
      const pitch = body.pitch ? readPitch(body.pitch) : undefined;
      if (pitch === null) {
        return NextResponse.json({ error: "pitch needs name, short and detailed" }, { status: 400 });
      }
      const demo = await saveDemo(leadId, template, slug, demoUrl(slug), pitch);
      return NextResponse.json({ ok: true, url: demo.demo_url });
    }

    if (body.action === "deleted") {
      const slugs = (body.slugs || []).filter((s) => !validateSlug(s));
      if (slugs.length === 0) return NextResponse.json({ error: "slugs are required" }, { status: 400 });
      const updated = await markDemosDeleted(slugs);
      return NextResponse.json({ ok: true, updated });
    }
  } catch (error: unknown) {
    return NextResponse.json({ error: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }

  return NextResponse.json({ error: "action must be 'saved' or 'deleted'" }, { status: 400 });
}
