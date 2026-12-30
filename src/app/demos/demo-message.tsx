"use client";

import { useState } from "react";
import { buildDemoFollowUpMessage, buildDemoIntroMessage, buildWhatsAppUrl, plainBusinessName } from "@/lib/outreach";
import { DemoItem } from "@/types/demo";

interface DemoMessageProps {
  demo: DemoItem;
  whatsappNumber: string | null;
  onMessage: (message: string, channel: "whatsapp" | "other") => void;
}

/**
 * First contact: the short and detailed texts the demo brought. After that: the follow-up, preceded by the
 * detailed text when the first message went out without the link.
 */
function messageOptions(demo: DemoItem): { label: string; text: string }[] {
  const name = demo.demo_pitch?.name ?? plainBusinessName(demo.name);
  if (demo.demo_sent_at) {
    const text = buildDemoFollowUpMessage({
      name,
      category: demo.category,
      demoUrl: demo.demo_url,
      viewed: demo.interest.visits > 0,
    });
    const followUp = { label: "Takip", text };
    const pitch = demo.demo_pitch;
    if (!pitch || pitch.short.includes(demo.demo_url)) return [followUp];
    return [{ label: "Linkli mesaj", text: pitch.detailed }, followUp];
  }
  if (!demo.demo_pitch) return [{ label: "Kısa", text: buildDemoIntroMessage(name, demo.demo_url) }];
  return [
    { label: "Kısa", text: demo.demo_pitch.short },
    { label: "Detaylı", text: demo.demo_pitch.detailed },
  ];
}

export function DemoMessage({ demo, whatsappNumber, onMessage }: DemoMessageProps) {
  const options = messageOptions(demo);
  const [selected, setSelected] = useState(options[0].label);
  const [message, setMessage] = useState(options[0].text);
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(message);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-3">
      {options.length > 1 && (
        <div className="flex items-center gap-0.5 bg-slate-200/70 p-1 rounded-lg w-fit">
          {options.map((option) => (
            <button
              key={option.label}
              type="button"
              aria-pressed={option.label === selected}
              onClick={() => {
                setSelected(option.label);
                setMessage(option.text);
              }}
              className={`px-3.5 py-1.5 rounded-md text-sm font-semibold transition ${
                option.label === selected ? "bg-white text-slate-950 shadow-xs" : "text-slate-600 hover:text-slate-950"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}

      <textarea
        aria-label="Mesaj"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        className="block w-full min-h-52 sm:min-h-40 p-3 rounded-lg border border-slate-300 bg-white text-base sm:text-sm leading-relaxed text-slate-900 focus:outline-none focus:border-slate-500"
      />

      {demo.demo_pitch?.ask && (
        <p className="text-sm text-slate-700">
          <strong>Dönerse sor:</strong> {demo.demo_pitch.ask}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {whatsappNumber ? (
          <a
            href={buildWhatsAppUrl(whatsappNumber, message)}
            target="_blank"
            rel="noreferrer"
            onClick={() => onMessage(message, "whatsapp")}
            className="h-11 px-5 inline-flex items-center rounded-lg bg-[#0f7a45] hover:bg-[#0c6338] text-white text-sm font-bold transition"
          >
            WhatsApp&apos;ta aç
          </a>
        ) : (
          <span className="text-sm text-slate-600">Cep numarası yok, kopyalayıp başka yerden gönder.</span>
        )}
        <button
          type="button"
          onClick={handleCopy}
          className="h-11 px-4 rounded-lg border border-slate-300 bg-white hover:border-slate-500 text-slate-800 text-sm font-semibold transition"
        >
          {isCopied ? "Kopyalandı" : "Kopyala"}
        </button>
        <button
          type="button"
          onClick={() => onMessage(message, "other")}
          className="h-11 px-4 rounded-lg text-slate-700 hover:text-slate-950 hover:underline underline-offset-4 text-sm font-semibold"
        >
          Başka yerden gönderdim
        </button>
      </div>
    </div>
  );
}
