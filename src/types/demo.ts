export type DemoAction = "whatsapp" | "call" | "maps" | "instagram" | "booking" | "panel";

export interface DemoView {
  id: string;
  business_id: string;
  slug: string;
  visitor_id: string | null;
  city: string | null;
  region: string | null;
  country: string | null;
  device: string | null;
  os: string | null;
  browser: string | null;
  referrer: string | null;
  duration_seconds: number | null;
  max_scroll: number | null;
  actions: DemoAction[];
  created_at: string;
}

/** The columns needed to judge interest, for queries that embed demo_views in a lead. */
export type DemoViewStat = Pick<DemoView, "slug" | "country" | "duration_seconds" | "actions" | "created_at">;

export interface DemoInterest {
  visits: number;
  lastViewedAt: string | null;
  longestSeconds: number | null;
  strongActions: DemoAction[];
  score: number;
}

export interface DemoFollowUp {
  id: string;
  name: string;
  category: string | null;
  phone: string | null;
  demo_url: string;
  demo_sent_at: string;
  /** Excluded as unreachable by phone, yet still in the list because of the demo. */
  unreachable: boolean;
  interest: DemoInterest;
}
