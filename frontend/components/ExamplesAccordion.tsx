"use client";

import { useState } from "react";
import { ExampleRecord } from "@/lib/types";
import { Lang, t } from "@/lib/i18n";

interface Props {
  examples: ExampleRecord[];
  lang: Lang;
}

export default function ExamplesAccordion({ examples, lang }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div className="animate-fade-in rounded-lg border border-border bg-surface">
      {/* Toggle header */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between px-4 py-3 text-left"
      >
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#444]">
            {t(lang, "examplesTitle")}
          </span>
          <span className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] text-[#555]">
            {examples.length}
          </span>
        </div>
        <svg
          className={`h-3 w-3 text-[#444] transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Content */}
      {open && (
        <div className="border-t border-border px-4 pb-4 pt-3 space-y-4">
          {examples.map((ex, i) => {
            const isHate = ex.label === 1;
            return (
              <div key={i} className="space-y-2">
                {/* Example header */}
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] text-[#444]">
                    {t(lang, "exampleLabel")} {i + 1}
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

                {/* Text A */}
                <div className="rounded border border-border bg-surface-2 p-3">
                  <p className="mb-1 font-mono text-[10px] text-[#3a3a3a]">
                    {t(lang, "textA")}
                  </p>
                  <p className="text-xs leading-relaxed text-[#aaa]">{ex.text_a}</p>
                </div>

                {/* Text B */}
                <div className="rounded border border-border bg-surface-2 p-3">
                  <p className="mb-1 font-mono text-[10px] text-[#3a3a3a]">
                    {t(lang, "textB")}
                  </p>
                  <p className="text-xs leading-relaxed text-[#aaa]">{ex.text_b}</p>
                </div>

                {/* Separator between examples */}
                {i < examples.length - 1 && (
                  <div className="border-t border-border" />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
