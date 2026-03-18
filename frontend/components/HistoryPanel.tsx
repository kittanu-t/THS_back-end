"use client";

import { HistoryEntry } from "@/lib/types";
import { Lang, t } from "@/lib/i18n";

interface Props {
  entries: HistoryEntry[];
  lang: Lang;
}

export default function HistoryPanel({ entries, lang }: Props) {
  if (entries.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-surface px-4 py-3">
        <p className="font-mono text-xs text-[#444]">{t(lang, "noHistory")}</p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in rounded-lg border border-border bg-surface">
      <div className="border-b border-border px-4 py-3">
        <span className="font-mono text-[10px] uppercase tracking-widest text-[#444]">
          {t(lang, "historyTitle")}
        </span>
      </div>

      <ul className="divide-y divide-border">
        {entries.map((entry) => {
          const isHate = entry.label === "HATE";
          const snippet =
            entry.text.length > 55
              ? entry.text.slice(0, 55).trimEnd() + "…"
              : entry.text;

          return (
            <li
              key={entry.request_id}
              className="flex items-center justify-between gap-4 px-4 py-2.5"
            >
              {/* Left — text snippet */}
              <span className="min-w-0 flex-1 truncate text-xs text-[#888]">
                {snippet}
              </span>

              {/* Right — label + latency */}
              <div className="flex flex-shrink-0 items-center gap-2">
                <span className="font-mono text-[10px] text-[#3a3a3a]">
                  {entry.latency_ms.toFixed(0)}ms
                </span>
                <span
                  className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-medium ${
                    isHate
                      ? "bg-hate/10 text-hate"
                      : "bg-non-hate/10 text-non-hate"
                  }`}
                >
                  {isHate ? t(lang, "hateLabel") : t(lang, "nonHateLabel")}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
