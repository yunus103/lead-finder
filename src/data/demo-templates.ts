export interface DemoTemplate {
  id: string;
  label: string;
  /** Matched case-insensitively against the lead's category to preselect the template. */
  categories: string[];
  /** What customers write to such a business for; completes "Müşterilerin … için size yazması". */
  benefit: string;
  /** What the site does for the business, shown in the template list. */
  summary: string;
}

// The first match wins, so the order matters:
// - detailing before kuafor and pasta: "oto kuaför" is a car wash, "pasta cila" is a polish.
// - petkuafor before kuafor: "pet kuaför". kuafor before guzellik: "kuaför ve güzellik salonu" sells hair first.
// - otoservis before teknikservis: "oto klima". halisaha before spor: "halı saha spor tesisi".
// - cambalkon before tadilat, koltukyikama before the rest of the home services.
// - organizasyon before dugun: "düğün organizasyonu" is a planner, not a venue, and "balon" contains "balo".
// - dugun before tadilat: "düğün dekorasyonu" is not a renovation.
export const DEMO_TEMPLATES: DemoTemplate[] = [
  {
    id: "pilates",
    label: "Pilates stüdyosu",
    categories: ["pilates", "yoga", "reformer"],
    benefit: "randevu",
    summary: "Ziyaretçi birkaç soruyla kendine uygun dersi buluyor, saat seçip WhatsApp'tan yazıyor.",
  },
  {
    id: "detailing",
    label: "Oto detailing",
    categories: ["detailing", "seramik kaplama", "ppf", "pasta cila", "oto kuaför", "oto yıkama"],
    benefit: "randevu ve paket bilgisi",
    summary: "Müşteri paketleri yan yana karşılaştırıyor, aracın kaç gün kalacağını görüp bırakacağı günü seçiyor.",
  },
  {
    id: "organizasyon",
    label: "Organizasyon",
    categories: ["organizasyon", "parti", "balon"],
    benefit: "müsait tarih ve teklif",
    summary: "Müşteri balon renklerini sayfada deniyor, tarihi ve kişi sayısını yazıp teklif istiyor.",
  },
  {
    id: "dugun",
    label: "Düğün ve davet mekanı",
    categories: ["düğün", "davet", "kır bahçesi", "balo", "wedding"],
    benefit: "müsait tarih ve davet teklifi",
    summary: "Çiftler boş hafta sonlarını görüyor, teklif istiyor veya salonu gezmek için saat seçiyor.",
  },
  {
    id: "petkuafor",
    label: "Pet kuaför ve otel",
    categories: ["pet kuaför", "petshop", "pet shop", "pet otel", "köpek", "evcil"],
    benefit: "bakım randevusu ve konaklama",
    summary: "Hayvanın boyuna göre bakım süresi ve boş saatler, pet otel için konaklama talebi.",
  },
  {
    id: "veteriner",
    label: "Veteriner kliniği",
    categories: ["veteriner"],
    benefit: "randevu ve aşı tarihi",
    summary: "Aşı takvimi, muayene randevusu ve panelde aşısı yaklaşanlara hatırlatma.",
  },
  {
    id: "kuafor",
    label: "Kuaför",
    categories: ["kuaför", "kuafor", "berber", "saç", "hair"],
    benefit: "randevu",
    summary: "Müşteri saç tonunu seçiyor, fotoğrafını ekliyor ve boş saate randevu istiyor.",
  },
  {
    id: "guzellik",
    label: "Güzellik merkezi",
    categories: ["güzellik", "epilasyon", "cilt bakım", "kirpik", "tırnak", "beauty"],
    benefit: "seans ve randevu",
    summary: "Müşteri bütün lazer seanslarının tarihini görüyor, panel sıradaki seansı hatırlatıyor.",
  },
  {
    id: "dovme",
    label: "Dövme stüdyosu",
    categories: ["dövme", "tattoo", "piercing"],
    benefit: "randevu ve tasarım",
    summary: "Müşteri dövmenin yerini ve boyunu fotoğraf üstünde gösterip randevu istiyor.",
  },
  {
    id: "otoservis",
    label: "Oto servis",
    categories: ["oto servis", "oto tamir", "oto bakım", "oto elektrik", "oto klima", "oto mekanik", "lastik"],
    benefit: "servis randevusu",
    summary: "Kilometreye göre sırası gelen bakım, servis günü ve panelde yıllık bakım hatırlatması.",
  },
  {
    id: "cambalkon",
    label: "Cam balkon ve pencere",
    categories: ["cam balkon", "pimapen", "pvc", "pencere", "duşakabin", "sineklik"],
    benefit: "ölçü ve teklif",
    summary: "Müşteri balkonun ölçüsünü ve rengini seçiyor, balkonu ekranda görüp keşif istiyor.",
  },
  {
    id: "tadilat",
    label: "Tadilat ve mutfak",
    categories: ["tadilat", "dekorasyon", "mutfak", "banyo", "iç mimar"],
    benefit: "keşif ve teklif",
    summary: "Müşteri mutfağın ölçüsünü, fotoğrafını ve uygun günü yazıyor, keşfe bilgiyle gidiliyor.",
  },
  {
    id: "rentacar",
    label: "Rent a car",
    categories: ["rent a car", "araç kiralama", "oto kiralama"],
    benefit: "müsait araç ve rezervasyon",
    summary: "Alış ve dönüş gününe göre boş araçlar, panelde teslim ve iade hatırlatması.",
  },
  {
    id: "emlak",
    label: "Emlak ofisi",
    categories: ["emlak", "gayrimenkul"],
    benefit: "ilan ve yer gösterme randevusu",
    summary: "Alıcı ilanı yerinde görmek için gün seçiyor, ev sahibi evini satmak için yazıyor.",
  },
  {
    id: "halisaha",
    label: "Halı saha",
    categories: ["halı saha", "halısaha"],
    benefit: "boş saat ve rezervasyon",
    summary: "Takımlar boş saatleri kendileri görüyor, her hafta oynayan takımın yeri korunuyor.",
  },
  {
    id: "spor",
    label: "Spor salonu ve kulübü",
    categories: ["spor", "fitness", "gym", "boks", "taekwondo", "jimnastik"],
    benefit: "ders programı ve deneme dersi",
    summary: "Yaşa ve branşa göre uygun ders, deneme dersi ve panelde aylık aidat hatırlatması.",
  },
  {
    id: "pasta",
    label: "Butik pasta",
    categories: ["pasta", "kurabiye"],
    benefit: "sipariş",
    summary: "Kişi sayısı, iç, yazı ve teslim günüyle eksiksiz sipariş, geçen yılın müşterileri panelde.",
  },
  {
    id: "restoran",
    label: "Restoran",
    categories: ["restoran", "restaurant", "lokanta", "kebap", "köfte", "kahvaltı"],
    benefit: "menü ve sipariş",
    summary: "Karekodlu menü, içindekiler ve alerjenler, gel al siparişi ve masa ayırtma.",
  },
  {
    id: "koltukyikama",
    label: "Koltuk ve halı yıkama",
    categories: ["koltuk yıkama", "halı yıkama", "yatak yıkama"],
    benefit: "fiyat ve randevu",
    summary: "Müşteri parçaları sayıyor, sürenin ve geliş aralığının ne olacağını görüyor.",
  },
  {
    id: "teknikservis",
    label: "Kombi, klima ve beyaz eşya servisi",
    categories: ["kombi", "klima", "beyaz eşya", "petek"],
    benefit: "servis kaydı",
    summary: "Cihaz, arıza, adres ve geliş aralığı tek talepte, panelde yıllık bakım hatırlatması.",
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
