"use client";

import { useState } from "react";
import { updateLeadStatusAction } from "@/app/leads/actions";
import { countDemoStages, DEMO_STAGES, demoStage, lastDemoContact } from "@/lib/demo-views";
import { CrmStatus } from "@/types/crm";
import { DemoContactUndo, DemoItem, DemoStage } from "@/types/demo";
import { logDemoMessageAction, undoDemoMessageAction } from "./actions";
import { DemoRow } from "./demo-row";

const SORT: Record<DemoStage, (a: DemoItem, b: DemoItem) => number> = {
  opened: (a, b) => b.interest.score - a.interest.score,
  follow_up: (a, b) => b.interest.score - a.interest.score || lastDemoContact(a) - lastDemoContact(b),
  to_send: (a, b) => b.review_count - a.review_count,
  sent: (a, b) => lastDemoContact(b) - lastDemoContact(a),
  replied: (a, b) => lastDemoContact(b) - lastDemoContact(a),
  closed: (a, b) => Date.parse(b.demo_created_at) - Date.parse(a.demo_created_at),
};

interface Notice {
  text: string;
  undo?: { id: string; values: DemoContactUndo };
}

export function DemoBoard({ initialDemos, initialStage }: { initialDemos: DemoItem[]; initialStage: DemoStage }) {
  const [demos, setDemos] = useState(initialDemos);
  const [stage, setStage] = useState(initialStage);
  const [notice, setNotice] = useState<Notice | null>(null);

  const counts = countDemoStages(demos);
  const active = DEMO_STAGES.find((s) => s.id === stage)!;
  const shown = demos.filter((d) => demoStage(d) === stage).sort(SORT[stage]);

  const patch = (id: string, values: Partial<DemoItem>) =>
    setDemos((all) => all.map((d) => (d.id === id ? { ...d, ...values } : d)));

  const handleMessage = async (demo: DemoItem, message: string, channel: "whatsapp" | "other") => {
    const res = await logDemoMessageAction(demo.id, message, channel);
    if (!res.success) {
      setNotice({ text: `Kaydedilemedi: ${res.error}` });
      return;
    }
    patch(demo.id, {
      crm_status: res.nextStatus,
      last_contacted_at: res.contactedAt,
      demo_sent_at: demo.demo_sent_at ?? res.contactedAt,
    });
    setNotice({
      text: `${demo.demo_pitch?.name ?? demo.name} gönderildi olarak işaretlendi.`,
      undo: { id: demo.id, values: res.undo },
    });
  };

  const handleUndo = async ({ id, values }: NonNullable<Notice["undo"]>) => {
    const res = await undoDemoMessageAction(id, values);
    if (!res.success) {
      setNotice({ text: `Geri alınamadı: ${res.error}` });
      return;
    }
    const { activityId: _, ...previous } = values;
    patch(id, previous);
    setNotice(null);
  };

  const handleStatus = async (demo: DemoItem, status: CrmStatus) => {
    const res = await updateLeadStatusAction(demo.id, status);
    if (!res.success) {
      setNotice({ text: `Kaydedilemedi: ${res.error}` });
      return;
    }
    const next = { ...demo, crm_status: status };
    patch(demo.id, next);
    const section = DEMO_STAGES.find((s) => s.id === demoStage(next))!.label;
    setNotice({ text: `${demo.demo_pitch?.name ?? demo.name} ${section} bölümüne taşındı.` });
  };

  return (
    <>
      <div role="tablist" aria-label="Demo durumu" className="flex flex-wrap gap-2">
        {DEMO_STAGES.map((s) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={s.id === stage}
            onClick={() => setStage(s.id)}
            className={`h-10 px-3.5 inline-flex items-center gap-2 rounded-xl text-sm font-semibold border transition ${
              s.id === stage
                ? "bg-slate-950 border-slate-950 text-white"
                : "bg-white border-slate-200 text-slate-700 hover:border-slate-400"
            }`}
          >
            {s.label}
            <span className={s.id === stage ? "text-slate-300" : "text-slate-500"}>{counts[s.id]}</span>
          </button>
        ))}
      </div>

      {notice && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800"
        >
          {notice.text}
          {notice.undo && (
            <button
              type="button"
              onClick={() => handleUndo(notice.undo!)}
              className="font-semibold text-blue-700 hover:underline underline-offset-4"
            >
              Göndermedim, geri al
            </button>
          )}
        </div>
      )}

      <section className="bg-white border border-slate-200/90 rounded-2xl shadow-xs">
        <p className="px-5 sm:px-6 py-4 text-sm text-slate-600 border-b border-slate-100">{active.hint}</p>
        {shown.length === 0 ? (
          <p className="px-5 sm:px-6 py-10 text-sm text-slate-500">Bu bölümde demo yok.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {shown.map((demo) => (
              <DemoRow key={demo.id} demo={demo} stage={stage} onMessage={handleMessage} onStatus={handleStatus} />
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
