export interface DemoTemplate {
  id: string;
  label: string;
  /** Matched case-insensitively against the lead's category to preselect the template. */
  categories: string[];
  /** What customers write to such a business for; completes "Müşterilerin … için size yazması". */
  benefit: string;
}

// The first match wins, so the order matters:
// - detailing before kuafor and pasta: "oto kuaför" is a car wash, "pasta cila" is a polish.
// - petkuafor before kuafor: "pet kuaför". kuafor before guzellik: "kuaför ve güzellik salonu" sells hair first.
// - otoservis before teknikservis: "oto klima". halisaha before spor: "halı saha spor tesisi".
// - cambalkon before tadilat, koltukyikama before the rest of the home services.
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
    id: "petkuafor",
    label: "Pet kuaför ve otel",
    categories: ["pet kuaför", "petshop", "pet shop", "pet otel", "köpek", "evcil"],
    benefit: "bakım randevusu ve konaklama",
  },
  { id: "veteriner", label: "Veteriner kliniği", categories: ["veteriner"], benefit: "randevu ve aşı tarihi" },
  {
    id: "kuafor",
    label: "Kuaför",
    categories: ["kuaför", "kuafor", "berber", "saç", "hair"],
    benefit: "randevu",
  },
  {
    id: "guzellik",
    label: "Güzellik merkezi",
    categories: ["güzellik", "epilasyon", "cilt bakım", "kirpik", "tırnak", "beauty"],
    benefit: "seans ve randevu",
  },
  { id: "dovme", label: "Dövme stüdyosu", categories: ["dövme", "tattoo", "piercing"], benefit: "randevu ve tasarım" },
  {
    id: "otoservis",
    label: "Oto servis",
    categories: ["oto servis", "oto tamir", "oto bakım", "oto elektrik", "oto klima", "oto mekanik", "lastik"],
    benefit: "servis randevusu",
  },
  {
    id: "cambalkon",
    label: "Cam balkon ve pencere",
    categories: ["cam balkon", "pimapen", "pvc", "pencere", "duşakabin", "sineklik"],
    benefit: "ölçü ve teklif",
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
  { id: "emlak", label: "Emlak ofisi", categories: ["emlak", "gayrimenkul"], benefit: "ilan ve yer gösterme randevusu" },
  { id: "halisaha", label: "Halı saha", categories: ["halı saha", "halısaha"], benefit: "boş saat ve rezervasyon" },
  {
    id: "spor",
    label: "Spor salonu ve kulübü",
    categories: ["spor", "fitness", "gym", "boks", "taekwondo", "jimnastik"],
    benefit: "ders programı ve deneme dersi",
  },
  { id: "pasta", label: "Butik pasta", categories: ["pasta", "kurabiye"], benefit: "sipariş" },
  {
    id: "restoran",
    label: "Restoran",
    categories: ["restoran", "restaurant", "lokanta", "kebap", "köfte", "kahvaltı"],
    benefit: "menü ve sipariş",
  },
  {
    id: "koltukyikama",
    label: "Koltuk ve halı yıkama",
    categories: ["koltuk yıkama", "halı yıkama", "yatak yıkama"],
    benefit: "fiyat ve randevu",
  },
  {
    id: "teknikservis",
    label: "Kombi, klima ve beyaz eşya servisi",
    categories: ["kombi", "klima", "beyaz eşya", "petek"],
    benefit: "servis kaydı",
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
