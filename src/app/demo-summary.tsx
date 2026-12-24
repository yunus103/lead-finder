import Link from "next/link";
import { DEMO_STAGES } from "@/lib/demo-views";
import { DemoStage } from "@/types/demo";

// Only the stages that ask for something to be done.
const SHOWN: DemoStage[] = ["opened", "follow_up", "to_send"];

export function DemoSummary({ counts }: { counts: Record<DemoStage, number> }) {
  const stages = DEMO_STAGES.filter((s) => SHOWN.includes(s.id) && counts[s.id] > 0);
  if (stages.length === 0) return null;

  return (
    <section className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:px-7 shadow-xs flex flex-wrap items-center gap-x-6 gap-y-3">
      <h2 className="text-base font-bold text-slate-950 tracking-tight">Demolar</h2>
      <div className="flex flex-wrap gap-2">
        {stages.map((stage) => (
          <Link
            key={stage.id}
            href={`/demos?tab=${stage.id}`}
            className={`h-9 px-3.5 inline-flex items-center gap-2 rounded-lg border text-xs font-semibold transition ${
              stage.id === "opened"
                ? "bg-emerald-600 border-emerald-600 text-white hover:bg-emerald-700"
                : "bg-white border-slate-200 text-slate-700 hover:border-slate-300"
            }`}
          >
            {stage.label} <strong>{counts[stage.id]}</strong>
          </Link>
        ))}
      </div>
    </section>
  );
}
