import { DemoAction, DemoInterest, DemoView, DemoViewStat } from "@/types/demo";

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
