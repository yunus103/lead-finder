"use client";

import { useState } from "react";
import Link from "next/link";
import { WhatsAppComposer } from "@/components/whatsapp-composer";
import { DEMO_ACTION_LABEL, formatDuration, timeAgo } from "@/lib/demo-views";
import { buildDemoFollowUpMessage, getPhoneInfo } from "@/lib/outreach";
import { DemoFollowUp } from "@/types/demo";

const VISIBLE_DEMOS = 8;

function DemoRow({ demo }: { demo: DemoFollowUp }) {
  const [showWhatsApp, setShowWhatsApp] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const { interest } = demo;
  const phone = getPhoneInfo(demo.phone);

  return (
    <li className="py-3.5 first:pt-0 last:pb-0 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Link href={`/leads/${demo.id}`} className="text-sm font-semibold text-slate-950 hover:text-blue-600 transition">
              {demo.name}
            </Link>
            {interest.strongActions.map((a) => (
              <span
                key={a}
                className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-emerald-600 text-white border border-emerald-600"
              >
                {DEMO_ACTION_LABEL[a]}
              </span>
            ))}
            {demo.unreachable && (
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200">
                Numara ulaşılamıyor olarak dışlanmış
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
            {interest.lastViewedAt ? (
              <>
                <span>
                  Son bakış <strong className="text-slate-900">{timeAgo(interest.lastViewedAt)}</strong>
                </span>
                <span>
                  <strong className="text-slate-900">{interest.visits}</strong> ziyaret
                </span>
                {interest.longestSeconds !== null && (
                  <span>
                    En uzunu <strong className="text-slate-900">{formatDuration(interest.longestSeconds)}</strong>
                  </span>
                )}
              </>
            ) : (
              <span>Henüz açılmadı, {timeAgo(demo.demo_sent_at)} gönderildi</span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {phone.e164 ? (
            <a href={`tel:+${phone.e164}`} className="font-mono text-xs font-bold text-slate-800 hover:text-blue-600 mr-1">
              {demo.phone}
            </a>
          ) : (
            <span className="font-mono text-xs text-slate-500 mr-1">{demo.phone || "Telefon yok"}</span>
          )}
          <Link
            href={`/leads/${demo.id}`}
            className="h-9 px-3.5 inline-flex items-center rounded-lg border border-slate-200 bg-white hover:border-slate-300 text-slate-700 text-xs font-semibold transition"
          >
            İşletme sayfası
          </Link>
          <button
            type="button"
            disabled={!phone.whatsappNumber}
            onClick={() => setShowWhatsApp((v) => !v)}
            title={phone.whatsappNumber ? undefined : "Cep numarası yok, WhatsApp kullanılamaz"}
            className="h-9 px-3.5 rounded-lg bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-bold transition disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed"
          >
            {isSent ? "Mesaj kaydedildi" : "Takip mesajı"}
          </button>
        </div>
      </div>

      {showWhatsApp && phone.whatsappNumber && (
        <WhatsAppComposer
          businessId={demo.id}
          whatsappNumber={phone.whatsappNumber}
          initialMessage={buildDemoFollowUpMessage({
            name: demo.name,
            category: demo.category,
            demoUrl: demo.demo_url,
            viewed: interest.visits > 0,
          })}
          onSent={() => {
            setIsSent(true);
            setShowWhatsApp(false);
          }}
          onClose={() => setShowWhatsApp(false)}
        />
      )}
    </li>
  );
}

/** Sent demos nobody followed up on, most interested first. A logged message removes the row on the next load. */
export function DemoFollowUps({ demos }: { demos: DemoFollowUp[] }) {
  return (
    <section className="bg-white border border-slate-200/90 border-l-4 border-l-emerald-500 rounded-2xl p-6 sm:p-7 shadow-xs">
      <div className="flex items-center justify-between gap-4 pb-4 mb-4 border-b border-slate-100">
        <h2 className="text-base font-bold text-slate-950 tracking-tight">Takip edilecek demolar ({demos.length})</h2>
        <Link href="/leads?crmTab=demos" className="text-xs font-bold text-slate-700 hover:text-slate-950">
          Tüm demolar →
        </Link>
      </div>
      <ul className="divide-y divide-slate-100">
        {demos.slice(0, VISIBLE_DEMOS).map((demo) => (
          <DemoRow key={demo.id} demo={demo} />
        ))}
      </ul>
    </section>
  );
}
