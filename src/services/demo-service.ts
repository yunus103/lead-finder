import { supabaseAdmin } from "@/lib/supabase";
import { buildDemoPrompt } from "@/lib/demo-prompt";
import { summarizeDemoViews } from "@/lib/demo-views";
import { slugFromName, validateSlug } from "@/lib/demo-slug";
import { getPhoneInfo, pickAngle } from "@/lib/outreach";
import { matchDemoTemplate } from "@/data/demo-templates";
import { getBusinessWithSources } from "./business-service";
import { getLatestWebsiteAudit } from "./website-service";
import { fetchPlaceDetails, PlaceDetails } from "./discovery/providers/google-maps-provider";
import { statusAfterMessage } from "./crm-service";
import { Business } from "@/types/business";
import { CrmStatus } from "@/types/crm";
import { DemoAction, DemoContactUndo, DemoItem, DemoPitch, DemoView, DemoViewStat } from "@/types/demo";

export type DemoFields = {
  demo_template: string | null;
  demo_slug: string | null;
  demo_url: string | null;
  demo_created_at: string | null;
  demo_sent_at: string | null;
  demo_view_count: number;
  demo_last_viewed_at: string | null;
  demo_deleted_at: string | null;
};

const DEMO_FIELDS =
  "demo_template, demo_slug, demo_url, demo_created_at, demo_sent_at, demo_view_count, demo_last_viewed_at, demo_deleted_at";

/**
 * Builds the agent prompt. Hours and reviews come live from Google; if that call fails
 * the prompt is still returned without them, with a warning. Without a slug the lead's current
 * one is used, or one derived from the name.
 */
export async function createDemoPrompt(
  businessId: string,
  templateId: string,
  requestedSlug?: string
): Promise<{ prompt: string; warning: string | null }> {
  const [data, audit] = await Promise.all([getBusinessWithSources(businessId), getLatestWebsiteAudit(businessId)]);
  if (!data) throw new Error("İşletme bulunamadı.");

  const { business, sources } = data;
  const slug = requestedSlug || business.demo_slug || slugFromName(business.name);
  const slugError = validateSlug(slug);
  if (slugError) throw new Error(`${slug}: ${slugError}`);

  const mapsSource = sources.find((s) => s.provider === "google_maps");

  let details: PlaceDetails | null = null;
  let warning: string | null = null;
  if (mapsSource?.external_id) {
    try {
      details = await fetchPlaceDetails(mapsSource.external_id);
    } catch (error: unknown) {
      warning = `Saatler ve yorumlar alınamadı: ${error instanceof Error ? error.message : String(error)}`;
    }
  }

  const prompt = buildDemoPrompt({
    business,
    templateId,
    slug,
    mapsUrl: mapsSource?.source_url || business.google_maps_url || null,
    angle: pickAngle({ ...business, audit }),
    details,
  });
  return { prompt, warning };
}

/** A new slug means a new demo: its dates, view counters and texts restart. */
export async function saveDemo(
  businessId: string,
  template: string,
  slug: string,
  url: string,
  pitch?: DemoPitch
): Promise<DemoFields> {
  const { data: current, error: readError } = await supabaseAdmin
    .from("businesses")
    .select("demo_slug, demo_created_at")
    .eq("id", businessId)
    .single();
  if (readError) throw new Error(readError.message);

  const isNewDemo = current.demo_slug !== slug || !current.demo_created_at;
  const { data, error } = await supabaseAdmin
    .from("businesses")
    .update({
      demo_template: template,
      demo_slug: slug,
      demo_url: url,
      demo_deleted_at: null,
      ...(isNewDemo && {
        demo_created_at: new Date().toISOString(),
        demo_sent_at: null,
        demo_view_count: 0,
        demo_last_viewed_at: null,
        demo_pitch: null,
      }),
      ...(pitch && { demo_pitch: pitch }),
    })
    .eq("id", businessId)
    .select(DEMO_FIELDS)
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function markDemoSent(businessId: string, url: string): Promise<string> {
  const sentAt = new Date().toISOString();
  const [updateRes, insertRes] = await Promise.all([
    supabaseAdmin.from("businesses").update({ demo_sent_at: sentAt }).eq("id", businessId),
    supabaseAdmin.from("lead_activities").insert({
      business_id: businessId,
      type: "note",
      content: `Demo gönderildi: ${url}`,
    }),
  ]);
  const error = updateRes.error || insertRes.error;
  if (error) throw new Error(error.message);
  return sentAt;
}

/** Marks demos removed from yaytech-demos. Slugs no lead points to are ignored. */
export async function markDemosDeleted(slugs: string[]): Promise<number> {
  const { data, error } = await supabaseAdmin
    .from("businesses")
    .update({ demo_deleted_at: new Date().toISOString() })
    .in("demo_slug", slugs)
    .is("demo_deleted_at", null)
    .select("id");
  if (error) throw new Error(error.message);
  return data.length;
}

export async function getDemoViews(businessId: string, slug: string): Promise<DemoView[]> {
  const { data, error } = await supabaseAdmin
    .from("demo_views")
    .select("*")
    .eq("business_id", businessId)
    .eq("slug", slug)
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw new Error(error.message);
  return data;
}

export async function getDemos(): Promise<DemoItem[]> {
  const { data, error } = await supabaseAdmin
    .from("businesses")
    .select(
      "id, name, category, district, phone, rating, review_count, crm_status, last_contacted_at, is_excluded, exclusion_reason, demo_template, demo_slug, demo_url, demo_created_at, demo_sent_at, demo_deleted_at, demo_pitch, demo_views(slug, country, duration_seconds, actions, created_at)"
    )
    .not("demo_url", "is", null)
    .order("demo_created_at", { ascending: false });
  if (error) throw new Error(error.message);

  type Row = Omit<DemoItem, "interest"> & { demo_slug: string; demo_views: DemoViewStat[] };
  return (data as Row[]).map(({ demo_slug, demo_views, ...demo }) => ({
    ...demo,
    interest: summarizeDemoViews(demo_views, demo_slug),
  }));
}

/** Logs the first message or a follow-up. The first one also marks the demo as sent. */
export async function logDemoMessage(
  businessId: string,
  message: string,
  channel: "whatsapp" | "other"
): Promise<{ contactedAt: string; nextStatus: CrmStatus; undo: DemoContactUndo }> {
  const { data: current, error: readError } = await supabaseAdmin
    .from("businesses")
    .select("crm_status, last_contacted_at, demo_sent_at")
    .eq("id", businessId)
    .single();
  if (readError) throw new Error(readError.message);

  const previous = current as Omit<DemoContactUndo, "activityId">;
  const contactedAt = new Date().toISOString();
  const nextStatus = statusAfterMessage(previous.crm_status);

  const { data: activity, error: insertError } = await supabaseAdmin
    .from("lead_activities")
    .insert({
      business_id: businessId,
      type: channel === "whatsapp" ? "whatsapp" : "note",
      outcome: channel === "whatsapp" ? "sent" : null,
      content: message,
      metadata: { previous_status: previous.crm_status, new_status: nextStatus },
    })
    .select("id")
    .single();
  if (insertError) throw new Error(insertError.message);

  const { error } = await supabaseAdmin
    .from("businesses")
    .update({
      crm_status: nextStatus,
      last_contacted_at: contactedAt,
      demo_sent_at: previous.demo_sent_at ?? contactedAt,
    })
    .eq("id", businessId);
  if (error) throw new Error(error.message);

  return { contactedAt, nextStatus, undo: { ...previous, activityId: activity.id } };
}

export async function undoDemoMessage(businessId: string, undo: DemoContactUndo): Promise<void> {
  const { activityId, crm_status, last_contacted_at, demo_sent_at } = undo;
  const { error } = await supabaseAdmin
    .from("businesses")
    .update({ crm_status, last_contacted_at, demo_sent_at })
    .eq("id", businessId);
  if (error) throw new Error(error.message);

  const { error: deleteError } = await supabaseAdmin
    .from("lead_activities")
    .delete()
    .eq("id", activityId)
    .eq("business_id", businessId);
  if (deleteError) throw new Error(deleteError.message);
}

const CANDIDATE_PAGE = 1000;

export type DemoCandidate = Pick<
  Business,
  "id" | "name" | "category" | "district" | "phone" | "rating" | "review_count" | "website_status"
>;

/**
 * Best untouched leads for a template, for the agent that prepares demos overnight. The template match
 * runs here instead of in SQL because Postgres does not lowercase Turkish letters reliably.
 */
export async function getDemoCandidates(templateId: string, limit: number): Promise<DemoCandidate[]> {
  const found: DemoCandidate[] = [];
  for (let from = 0; found.length < limit; from += CANDIDATE_PAGE) {
    const { data, error } = await supabaseAdmin
      .from("businesses")
      .select("id, name, category, district, phone, rating, review_count, website_status")
      .eq("is_excluded", false)
      .eq("crm_status", "NEW")
      .in("website_status", ["NO_WEBSITE", "UNREACHABLE"])
      .or("demo_url.is.null,demo_deleted_at.not.is.null")
      // Sending a demo leaves the status at NEW; a lead that already got one is not a fresh candidate.
      .is("demo_sent_at", null)
      .order("review_count", { ascending: false })
      .order("rating", { ascending: false, nullsFirst: false })
      .order("id")
      .range(from, from + CANDIDATE_PAGE - 1);
    if (error) throw new Error(error.message);

    found.push(
      ...data.filter((b) => matchDemoTemplate(b.category)?.id === templateId && getPhoneInfo(b.phone).whatsappNumber)
    );
    if (data.length < CANDIDATE_PAGE) break;
  }
  return found.slice(0, limit);
}

export type DemoViewEvent =
  | { type: "open"; id: string; slug: string; visitorId: string | null; referrer: string | null;
      city: string | null; region: string | null; country: string | null; device: string; os: string; browser: string }
  | { type: "end"; id: string; slug: string; durationSeconds: number; maxScroll: number }
  | { type: "action"; id: string; slug: string; action: DemoAction };

/** Views of slugs no live lead points to (not yet saved, or deleted) are dropped. */
export async function recordDemoView(event: DemoViewEvent): Promise<void> {
  if (event.type === "open") {
    const { data: business } = await supabaseAdmin
      .from("businesses")
      .select("id")
      .eq("demo_slug", event.slug)
      .is("demo_deleted_at", null)
      .limit(1)
      .maybeSingle();
    if (!business) return;

    const { error } = await supabaseAdmin.from("demo_views").insert({
      id: event.id,
      business_id: business.id,
      slug: event.slug,
      visitor_id: event.visitorId,
      referrer: event.referrer,
      city: event.city,
      region: event.region,
      country: event.country,
      device: event.device,
      os: event.os,
      browser: event.browser,
    });
    // A replayed beacon hits the primary key; that is not an error worth surfacing.
    if (error && error.code !== "23505") throw new Error(error.message);
    return;
  }

  if (event.type === "end") {
    const { error } = await supabaseAdmin
      .from("demo_views")
      .update({ duration_seconds: event.durationSeconds, max_scroll: event.maxScroll })
      .eq("id", event.id)
      .eq("slug", event.slug);
    if (error) throw new Error(error.message);
    return;
  }

  const { data: view } = await supabaseAdmin
    .from("demo_views")
    .select("actions")
    .eq("id", event.id)
    .eq("slug", event.slug)
    .maybeSingle();
  if (!view || view.actions.includes(event.action)) return;

  const { error } = await supabaseAdmin
    .from("demo_views")
    .update({ actions: [...view.actions, event.action] })
    .eq("id", event.id);
  if (error) throw new Error(error.message);
}
