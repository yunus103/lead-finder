import { CrmStatus } from "./crm";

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

/** First-contact texts written by the agent that built the demo. */
export interface DemoPitch {
  /** The business name as a person would say it; Google names often carry keywords. */
  name: string;
  short: string;
  detailed: string;
  /** What the demo assumes and the owner has to confirm. */
  ask: string | null;
}

export interface DemoItem {
  id: string;
  name: string;
  category: string | null;
  district: string | null;
  phone: string | null;
  rating: number | null;
  review_count: number;
  crm_status: CrmStatus;
  last_contacted_at: string | null;
  is_excluded: boolean;
  exclusion_reason: string | null;
  demo_template: string | null;
  demo_url: string;
  demo_created_at: string;
  demo_sent_at: string | null;
  demo_deleted_at: string | null;
  demo_pitch: DemoPitch | null;
  interest: DemoInterest;
}

export type DemoStage = "to_send" | "sent" | "opened" | "follow_up" | "replied" | "closed";

/** What a logged message overwrote, so opening WhatsApp by mistake can be taken back. */
export type DemoContactUndo = Pick<DemoItem, "crm_status" | "last_contacted_at" | "demo_sent_at"> & {
  activityId: string;
};
