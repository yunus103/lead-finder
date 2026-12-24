import { DemoAction, DemoInterest, DemoItem, DemoStage, DemoView, DemoViewStat } from "@/types/demo";

export const DEMO_ACTION_LABEL: Record<DemoAction, string> = {
  booking: "Rezervasyonu denedi",
  panel: "İşletme panelini açtı",
  whatsapp: "WhatsApp'a bastı",
  call: "Aramaya bastı",
  maps: "Haritayı açtı",
  instagram: "Instagram'a baktı",
};

const STRONG_ACTIONS: DemoAction[] = ["booking", "panel", "whatsapp", "call"];

export function isStrongAction(action: DemoAction): boolean {
  return STRONG_ACTIONS.includes(action);
}

/**
 * Link checkers of Meta, TikTok etc. open the page in a real browser with an ordinary user agent;
 * what gives them away is the data centre abroad. The leads are all in Turkey, so an open from
 * another country only counts when something was clicked.
 */
export function isHumanView(view: Pick<DemoView, "country" | "actions">): boolean {
  return !view.country || view.country === "TR" || view.actions.length > 0;
}

// Beyond this a tab was most likely just left open.
const MAX_COUNTED_SECONDS = 300;

/** One strong action weighs as much as five visits, thirty seconds of reading as much as one. */
export function summarizeDemoViews(views: DemoViewStat[], slug: string | null | undefined): DemoInterest {
  const human = views.filter((v) => v.slug === slug && isHumanView(v));
  const durations = human.map((v) => v.duration_seconds).filter((s) => s !== null);
  const longestSeconds = durations.length > 0 ? Math.max(...durations) : null;
  const strongActions = [...new Set(human.flatMap((v) => v.actions))].filter(isStrongAction);

  return {
    visits: human.length,
    lastViewedAt: human.reduce<string | null>((last, v) => (!last || v.created_at > last ? v.created_at : last), null),
    longestSeconds,
    strongActions,
    score: human.length + Math.min(longestSeconds ?? 0, MAX_COUNTED_SECONDS) / 30 + strongActions.length * 5,
  };
}

const FOLLOW_UP_AFTER_MS = 5 * 24 * 60 * 60 * 1000;

/** Later of the demo itself and any call or message after it. */
export function lastDemoContact(demo: Pick<DemoItem, "demo_sent_at" | "last_contacted_at">): number {
  return Math.max(Date.parse(demo.demo_sent_at ?? "") || 0, Date.parse(demo.last_contacted_at ?? "") || 0);
}

/** Leads excluded as unreachable by phone stay open, because the demo can reach them another way. */
export function demoStage(demo: DemoItem): DemoStage {
  if (
    demo.demo_deleted_at ||
    demo.crm_status === "WON" ||
    demo.crm_status === "LOST" ||
    (demo.is_excluded && demo.exclusion_reason !== "invalid_number")
  ) {
    return "closed";
  }
  if (demo.crm_status === "INTERESTED" || demo.crm_status === "MEETING" || demo.crm_status === "PROPOSAL") {
    return "replied";
  }
  if (!demo.demo_sent_at) return "to_send";

  const lastContact = lastDemoContact(demo);
  if (demo.interest.lastViewedAt && Date.parse(demo.interest.lastViewedAt) > lastContact) return "opened";
  return Date.now() - lastContact > FOLLOW_UP_AFTER_MS ? "follow_up" : "sent";
}

/** In the order they are shown: whoever just looked comes first. */
export const DEMO_STAGES: { id: DemoStage; label: string; hint: string }[] = [
  { id: "opened", label: "Açıldı", hint: "Son mesajından sonra demoya baktılar. Önce bunlara yaz." },
  { id: "follow_up", label: "Takip et", hint: "5 gündür ses yok. Kısa bir takip mesajı at." },
  { id: "to_send", label: "Gönderilecek", hint: "Demo hazır, mesaj atılmadı." },
  { id: "sent", label: "Gönderildi", hint: "Mesaj atıldı, cevap bekleniyor. 5 gün sonra Takip et bölümüne geçer." },
  { id: "replied", label: "Cevap verdi", hint: "Görüşmesi süren işletmeler." },
  { id: "closed", label: "Kapandı", hint: "Dönmeyenler, müşteri olanlar ve silinen demolar." },
];

export function countDemoStages(demos: DemoItem[]): Record<DemoStage, number> {
  const counts: Record<DemoStage, number> = { to_send: 0, opened: 0, follow_up: 0, sent: 0, replied: 0, closed: 0 };
  for (const demo of demos) counts[demoStage(demo)]++;
  return counts;
}

export function timeAgo(iso: string): string {
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (minutes < 1) return "az önce";
  if (minutes < 60) return `${minutes} dk önce`;
  if (minutes < 24 * 60) return `${Math.floor(minutes / 60)} sa önce`;
  return `${Math.floor(minutes / (24 * 60))} gün önce`;
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds} sn`;
  const rest = seconds % 60;
  return rest ? `${Math.floor(seconds / 60)} dk ${rest} sn` : `${Math.floor(seconds / 60)} dk`;
}
