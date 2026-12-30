import { NextRequest, NextResponse } from "next/server";
import { executeDiscovery, saveSelectedCandidateLeads } from "@/services/discovery/orchestrator";
import { DiscoveredCandidateLead } from "@/services/discovery/types";
import { isDemosApiAuthorized } from "@/lib/demos-auth";
import { getPhoneInfo } from "@/lib/outreach";

// POST { "sector": "Veteriner Kliniği", "district": "Bakırköy", "city": "İstanbul" }
//   → { found, alreadySaved, saved: [{ id, name, ... }] }
// Searches Google Maps and saves only the leads worth a demo. One call costs up to three Google Places requests.

const DEFAULT_CITY = "İstanbul";
const SEARCH_LIMIT = 60;
const MIN_RATING = 4.3;
const MIN_REVIEWS = 30;

function isStrongLead(lead: DiscoveredCandidateLead): boolean {
  return (
    !lead.already_saved &&
    (lead.website_status === "NO_WEBSITE" || lead.website_status === "UNREACHABLE") &&
    (lead.rating ?? 0) >= MIN_RATING &&
    lead.review_count >= MIN_REVIEWS &&
    getPhoneInfo(lead.phone).whatsappNumber !== null
  );
}

export async function POST(req: NextRequest) {
  if (!isDemosApiAuthorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: { sector?: string; district?: string; city?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const { sector, district, city = DEFAULT_CITY } = body;
  if (!sector || !district) return NextResponse.json({ error: "sector and district are required" }, { status: 400 });

  try {
    const { items } = await executeDiscovery({
      location: city,
      district,
      sector,
      sources: ["google_maps"],
      limit: SEARCH_LIMIT,
    });
    const strong = items.filter(isStrongLead);
    const { idsByTempId } = await saveSelectedCandidateLeads(strong);

    return NextResponse.json({
      found: items.length,
      alreadySaved: items.filter((lead) => lead.already_saved).length,
      saved: strong.map((lead) => ({
        id: idsByTempId[lead.tempId],
        name: lead.name,
        category: lead.category,
        address: lead.address,
        phone: lead.phone,
        instagram: lead.instagram,
        rating: lead.rating,
        reviewCount: lead.review_count,
      })),
    });
  } catch (error: unknown) {
    return NextResponse.json({ error: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}
