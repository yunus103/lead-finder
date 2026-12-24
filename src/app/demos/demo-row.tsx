"use client";

import { useState } from "react";
import Link from "next/link";
import { DEMO_TEMPLATES } from "@/data/demo-templates";
import { DEMO_ACTION_LABEL, formatDuration, timeAgo } from "@/lib/demo-views";
import { getPhoneInfo } from "@/lib/outreach";
import { CRM_STATUS_CONFIG, CrmStatus } from "@/types/crm";
import { DemoItem, DemoStage } from "@/types/demo";
import { DemoMessage } from "./demo-message";

interface DemoRowProps {
  demo: DemoItem;
  stage: DemoStage;
  onMessage: (demo: DemoItem, message: string, channel: "whatsapp" | "other") => Promise<void>;
  onStatus: (demo: DemoItem, status: CrmStatus) => Promise<void>;
}

const quietButton =
  "h-10 px-3.5 inline-flex items-center rounded-lg border border-slate-200 bg-white hover:border-slate-400 text-slate-700 text-sm font-semibold transition";

function closedReason(demo: DemoItem): string {
  if (demo.crm_status === "WON" || demo.crm_status === "LOST") return CRM_STATUS_CONFIG[demo.crm_status].label;
  return demo.demo_deleted_at ? "Demo silindi" : "Dışlandı";
}

function Interest({ demo }: { demo: DemoItem }) {
  const { visits, lastViewedAt, longestSeconds, strongActions } = demo.interest;
  if (!demo.demo_sent_at && !lastViewedAt) return null;

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-slate-600">
      {demo.demo_sent_at && <span>{timeAgo(demo.demo_sent_at)} gönderildi</span>}
      {lastViewedAt ? (
        <span>
          <strong className="text-slate-900">{visits} kez açıldı</strong>, son {timeAgo(lastViewedAt)}
          {longestSeconds !== null && `, en uzun ${formatDuration(longestSeconds)}`}
        </span>
      ) : (
        <span>Henüz açılmadı</span>
      )}
      {strongActions.map((action) => (
        <span key={action} className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900 text-xs font-semibold">
          {DEMO_ACTION_LABEL[action]}
        </span>
      ))}
    </div>
  );
}

export function DemoRow({ demo, stage, onMessage, onStatus }: DemoRowProps) {
  const [isMessageOpen, setIsMessageOpen] = useState(false);
  const phone = getPhoneInfo(demo.phone);
  const template = DEMO_TEMPLATES.find((t) => t.id === demo.demo_template);
  const isWaiting = stage === "sent" || stage === "opened" || stage === "follow_up";

  return (
    <li className="px-5 sm:px-6 py-5 space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center gap-4">
        <div className="flex gap-4 min-w-0 flex-1">
          <a
            href={`${demo.demo_url}?me=1`}
            target="_blank"
            rel="noreferrer"
            aria-label={`${demo.name} demosunu aç`}
            className="shrink-0 self-start w-24 sm:w-44 aspect-[1200/630] rounded-lg overflow-hidden bg-slate-100 border border-slate-200"
          >
            {!demo.demo_deleted_at && (
              <img
                src={`${demo.demo_url}/assets/og.jpg`}
                alt=""
                loading="lazy"
                className="w-full h-full object-cover"
              />
            )}
          </a>

          <div className="min-w-0 flex-1 space-y-2">
            <div>
              <h2 className="text-base font-bold text-slate-950">{demo.demo_pitch?.name ?? demo.name}</h2>
              <p className="text-sm text-slate-600">
                {[
                  template?.label,
                  demo.district,
                  demo.rating && `Google ${demo.rating.toLocaleString("tr-TR")} puan, ${demo.review_count} yorum`,
                ]
                  .filter(Boolean)
                  .join(", ")}
              </p>
            </div>
            <Interest demo={demo} />
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
              {phone.e164 && (
                <a href={`tel:+${phone.e164}`} className="font-mono font-semibold text-slate-900 hover:text-blue-700">
                  {demo.phone}
                </a>
              )}
              {!demo.demo_deleted_at && (
                <a
                  href={`${demo.demo_url}?me=1`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-blue-700 hover:underline underline-offset-4"
                >
                  Demoyu aç
                </a>
              )}
              <Link href={`/leads/${demo.id}`} className="font-semibold text-blue-700 hover:underline underline-offset-4">
                İşletme sayfası
              </Link>
            </div>
          </div>
        </div>

        {stage === "closed" ? (
          <div className="shrink-0 flex flex-wrap items-center gap-3 text-sm text-slate-600">
            {closedReason(demo)}
            {demo.crm_status === "LOST" && !demo.demo_deleted_at && (
              <button
                type="button"
                onClick={() => onStatus(demo, demo.demo_sent_at ? "CONTACTED" : "NEW")}
                className={quietButton}
              >
                Geri aç
              </button>
            )}
          </div>
        ) : (
          <div className="shrink-0 flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-expanded={isMessageOpen}
              onClick={() => setIsMessageOpen((open) => !open)}
              className="h-10 px-4 inline-flex items-center rounded-lg bg-slate-950 hover:bg-slate-800 text-white text-sm font-semibold transition"
            >
              {isMessageOpen ? "Mesajı gizle" : stage === "to_send" ? "Mesajı gör" : "Takip mesajı"}
            </button>
            {isWaiting && (
              <button type="button" onClick={() => onStatus(demo, "INTERESTED")} className={quietButton}>
                Cevap verdi
              </button>
            )}
            {stage === "replied" && (
              <button type="button" onClick={() => onStatus(demo, "WON")} className={quietButton}>
                Müşteri oldu
              </button>
            )}
            <button type="button" onClick={() => onStatus(demo, "LOST")} className={quietButton}>
              {stage === "to_send" ? "Listeden çıkar" : "Olmadı, kapat"}
            </button>
          </div>
        )}
      </div>

      {isMessageOpen && stage !== "closed" && (
        <DemoMessage
          demo={demo}
          whatsappNumber={phone.whatsappNumber}
          onMessage={(message, channel) => onMessage(demo, message, channel)}
        />
      )}
    </li>
  );
}
