import { getDemos } from "@/services/demo-service";
import { DEMO_TEMPLATES } from "@/data/demo-templates";
import { DemosHeader } from "../demos-header";

export const dynamic = "force-dynamic";

export default async function TemplatesPage() {
  const demos = await getDemos();
  const templates = DEMO_TEMPLATES.map((template) => {
    const made = demos.filter((d) => d.demo_template === template.id);
    // Newest first, so this is the version closest to the current template.
    return { ...template, madeCount: made.length, example: made.find((d) => !d.demo_deleted_at) ?? null };
  });

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 space-y-5">
      <DemosHeader active="templates" summary={`${templates.length} sektör için hazır şablon var.`} />
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {templates.map(({ id, label, summary, madeCount, example }) => (
          <li key={id} className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs flex flex-col">
            <div className="aspect-[1200/630] bg-slate-100">
              {example && (
                <img
                  src={`${example.demo_url}/assets/og.jpg`}
                  alt=""
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            <div className="p-5 flex flex-col flex-1">
              <h2 className="text-base font-bold text-slate-950">{label}</h2>
              <p className="text-sm text-slate-600 mt-1 mb-4 leading-relaxed">{summary}</p>
              <div className="mt-auto flex items-center justify-between gap-3">
                {example ? (
                  <a
                    href={`${example.demo_url}?me=1`}
                    target="_blank"
                    rel="noreferrer"
                    className="h-10 px-4 inline-flex items-center rounded-lg border border-slate-300 hover:border-slate-400 text-slate-900 text-sm font-semibold transition"
                  >
                    Örneği aç
                  </a>
                ) : (
                  <span className="text-sm text-slate-500">Yayında örneği yok</span>
                )}
                <span className="text-sm text-slate-500">{madeCount} demo</span>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
