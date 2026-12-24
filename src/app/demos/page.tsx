import { getDemos } from "@/services/demo-service";
import { countDemoStages, DEMO_STAGES } from "@/lib/demo-views";
import { DemoBoard } from "./demo-board";
import { DemosHeader } from "./demos-header";

export const dynamic = "force-dynamic";

export default async function DemosPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const [{ tab }, demos] = await Promise.all([searchParams, getDemos()]);
  const counts = countDemoStages(demos);
  const initialStage =
    DEMO_STAGES.find((s) => s.id === tab)?.id ?? DEMO_STAGES.find((s) => counts[s.id] > 0)?.id ?? "to_send";

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 space-y-5">
      <DemosHeader active="demos" summary={`${demos.length} işletmeye demo yapıldı.`} />
      <DemoBoard initialDemos={demos} initialStage={initialStage} />
    </main>
  );
}
