"use client";

import { ClassifyResponse } from "@/lib/types";
import { Lang, t } from "@/lib/i18n";

interface Props {
  result: ClassifyResponse;
  lang: Lang;
  onFeedback: (correct: boolean) => void;
  feedbackSent: boolean;
}

export default function ResultCard({ result, lang, onFeedback, feedbackSent }: Props) {
  const isHate = result.label === "HATE";

  const shortId = result.request_id.slice(0, 8);
  const labelText = isHate ? t(lang, "hate") : t(lang, "nonHate");

  return (
    <div
      className={`animate-slide-up rounded-lg border border-border bg-surface p-5 ${
        isHate ? "border-l-[3px] border-l-hate" : "border-l-[3px] border-l-non-hate"
      }`}
    >
      {/* Section label */}
      <p className="mb-3 font-mono text-[10px] uppercase tracking-widest text-[#444]">
        {t(lang, "resultLabel")}
      </p>

      {/* Main label */}
      <div className="flex items-center gap-3">
        <div
          className={`h-2.5 w-2.5 flex-shrink-0 rounded-full ${
            isHate ? "bg-hate shadow-[0_0_8px_rgba(244,63,94,0.6)]" : "bg-non-hate shadow-[0_0_8px_rgba(74,222,128,0.5)]"
          }`}
        />
        <span
          className={`font-display text-xl font-semibold tracking-tight ${
            isHate ? "text-hate" : "text-non-hate"
          }`}
        >
          {labelText}
        </span>
      </div>

      {/* Meta row */}
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-[#555]">
        <span>
          {t(lang, "confidence")}{" "}
          <span className="text-[#888]">{(result.confidence * 100).toFixed(0)}%</span>
        </span>
        <span className="text-[#2a2a2a]">·</span>
        <span>
          {result.latency_ms.toFixed(0)}
          <span className="text-[#3a3a3a]">ms</span>
        </span>
        <span className="text-[#2a2a2a]">·</span>
        <span className="text-[#3a3a3a]">
          {t(lang, "reqId")} {shortId}
        </span>
      </div>

      {/* Divider */}
      <div className="my-4 border-t border-border" />

      {/* Feedback */}
      <div className="flex items-center gap-3">
        <span className="font-mono text-xs text-[#444]">
          {feedbackSent ? "" : t(lang, "feedbackPrompt")}
        </span>
        {feedbackSent ? (
          <span className="animate-fade-in font-mono text-xs text-[#555]">
            {t(lang, "feedbackSent")} ✓
          </span>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={() => onFeedback(true)}
              className="rounded border border-border bg-surface-2 px-3 py-1 font-mono text-xs text-[#888] transition-all hover:border-non-hate hover:text-non-hate"
            >
              {t(lang, "correct")}
            </button>
            <button
              onClick={() => onFeedback(false)}
              className="rounded border border-border bg-surface-2 px-3 py-1 font-mono text-xs text-[#888] transition-all hover:border-hate hover:text-hate"
            >
              {t(lang, "wrong")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
