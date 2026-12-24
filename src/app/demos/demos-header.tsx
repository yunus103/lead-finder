import Link from "next/link";

const TABS = [
  { id: "demos", href: "/demos", label: "Demolar" },
  { id: "templates", href: "/demos/templates", label: "Şablonlar" },
] as const;

export function DemosHeader({ active, summary }: { active: (typeof TABS)[number]["id"]; summary: string }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <h1 className="text-xl font-bold text-slate-950 tracking-tight">
          {TABS.find((t) => t.id === active)?.label}
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">{summary}</p>
      </div>
      <nav className="flex items-center gap-0.5 bg-slate-100 p-1 rounded-xl self-start" aria-label="Demo bölümleri">
        {TABS.map((tab) => (
          <Link
            key={tab.id}
            href={tab.href}
            aria-current={tab.id === active ? "page" : undefined}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
              tab.id === active ? "bg-white text-slate-950 shadow-xs" : "text-slate-600 hover:text-slate-950"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
