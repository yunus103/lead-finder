export interface DemoTemplate {
  id: string;
  label: string;
  /** Matched case-insensitively against the lead's category to preselect the template. */
  categories: string[];
  /** What customers write to such a business for; completes "Müşterilerin … için size yazması". */
  benefit: string;
}

// The first match wins, so the order matters:
// - detailing before kuafor: "oto kuaför" is a car wash.
// - organizasyon before dugun: "düğün organizasyonu" is a planner, not a venue, and "balon" contains "balo".
// - dugun before tadilat: "düğün dekorasyonu" is not a renovation.
export const DEMO_TEMPLATES: DemoTemplate[] = [
  { id: "pilates", label: "Pilates stüdyosu", categories: ["pilates", "yoga", "reformer"], benefit: "randevu" },
  {
    id: "detailing",
    label: "Oto detailing",
    categories: ["detailing", "seramik kaplama", "ppf", "pasta cila", "oto kuaför", "oto yıkama"],
    benefit: "randevu ve paket bilgisi",
  },
  {
    id: "organizasyon",
    label: "Organizasyon",
    categories: ["organizasyon", "parti", "balon"],
    benefit: "müsait tarih ve teklif",
  },
  {
    id: "dugun",
    label: "Düğün ve davet mekanı",
    categories: ["düğün", "davet", "kır bahçesi", "balo", "wedding"],
    benefit: "müsait tarih ve davet teklifi",
  },
  {
    id: "kuafor",
    label: "Kuaför ve güzellik",
    categories: ["kuaför", "kuafor", "berber", "güzellik", "saç", "tırnak", "hair", "beauty"],
    benefit: "randevu",
  },
  {
    id: "tadilat",
    label: "Tadilat ve mutfak",
    categories: ["tadilat", "dekorasyon", "mutfak", "banyo", "iç mimar"],
    benefit: "keşif ve teklif",
  },
  {
    id: "rentacar",
    label: "Rent a car",
    categories: ["rent a car", "araç kiralama", "oto kiralama"],
    benefit: "müsait araç ve rezervasyon",
  },
];

export function isDemoTemplate(id: string | null | undefined): id is string {
  return DEMO_TEMPLATES.some((t) => t.id === id);
}

/** Turkish lowercasing turns the I of "HAIR" into ı, so ı and i are treated as the same letter. */
function fold(text: string): string {
  return text.toLocaleLowerCase("tr").replace(/ı/g, "i");
}

export function matchDemoTemplate(category: string | null): DemoTemplate | null {
  const c = fold(category || "");
  return DEMO_TEMPLATES.find((t) => t.categories.some((k) => c.includes(fold(k)))) ?? null;
}
