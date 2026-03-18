"use client";

import { useState, useEffect, useCallback } from "react";
import { ClassifyResponse, FeedbackPayload, HistoryEntry } from "@/lib/types";
import { Lang, t } from "@/lib/i18n";
import { getQuota, incrementQuota, isQuotaExceeded, DAILY_LIMIT } from "@/lib/quota";
import ResultCard from "@/components/ResultCard";
import ExamplesAccordion from "@/components/ExamplesAccordion";
import HistoryPanel from "@/components/HistoryPanel";

const HISTORY_KEY = "ths_history";

export default function Page() {
  const [text, setText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ClassifyResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lang, setLang] = useState<Lang>("en");
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [quota, setQuota] = useState({ used: 0, limit: DAILY_LIMIT, remaining: DAILY_LIMIT });
  const [health, setHealth] = useState<"checking" | "online" | "offline">("checking");
  const [feedbackSent, setFeedbackSent] = useState(false);

  // Hydrate from localStorage after mount (avoids SSR mismatch)
  useEffect(() => {
    setQuota(getQuota());
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (raw) setHistory(JSON.parse(raw));
    } catch { /* ignore */ }
  }, []);

  // Health check on mount
  useEffect(() => {
    fetch("/api/health")
      .then((r) => setHealth(r.ok ? "online" : "offline"))
      .catch(() => setHealth("offline"));
  }, []);

  const handleClassify = useCallback(async () => {
    const trimmed = text.trim();

    if (!trimmed) {
      setError(t(lang, "errorEmpty"));
      return;
    }
    if (isQuotaExceeded()) {
      setError(t(lang, "quotaExceeded"));
      return;
    }

    setError(null);
    setResult(null);
    setFeedbackSent(false);
    setIsLoading(true);

    try {
      const res = await fetch("/api/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: trimmed, top_k: 3 }),
      });

      if (res.status === 429) {
        setError(t(lang, "errorQuota429"));
        return;
      }
      if (!res.ok) {
        setError(t(lang, "errorServer"));
        return;
      }

      const data: ClassifyResponse = await res.json();
      setResult(data);

      // Track quota client-side
      incrementQuota();
      setQuota(getQuota());

      // Prepend to history (cap at 10)
      const entry: HistoryEntry = {
        request_id: data.request_id,
        text: trimmed,
        label: data.label,
        latency_ms: data.latency_ms,
        timestamp: data.timestamp,
      };
      const updated = [entry, ...history].slice(0, 10);
      setHistory(updated);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    } catch {
      setError(t(lang, "errorServer"));
    } finally {
      setIsLoading(false);
    }
  }, [text, lang, history]);

  // Keyboard shortcut: Ctrl/Cmd + Enter
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleClassify();
    }
  };

  const handleFeedback = async (correct: boolean) => {
    if (!result) return;
    setFeedbackSent(true);
    const payload: FeedbackPayload = {
      request_id: result.request_id,
      text: text.trim(),
      predicted: result.label,
      correct,
    };
    try {
      await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } catch { /* fire-and-forget */ }
  };

  return (
    <main className="min-h-screen bg-bg px-4 py-12">
      <div className="mx-auto max-w-2xl space-y-5">

        {/* ── Header ─────────────────────────────────────────────── */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="font-display text-[1.65rem] font-light leading-tight tracking-tight text-[#ededed]">
              <span className="text-accent">
                {t(lang, "title_line1")}
              </span>
              <br />
              {t(lang, "title_line2")}
            </h1>
            <p className="mt-1.5 font-mono text-[11px] text-[#3a3a3a]">
              {t(lang, "subtitle")}
            </p>
          </div>

          <div className="flex flex-col items-end gap-2.5 pt-0.5">
            {/* Language toggle */}
            <div className="flex items-center overflow-hidden rounded border border-border bg-surface font-mono text-[11px]">
              <button
                onClick={() => setLang("en")}
                className={`px-3 py-1.5 transition-colors ${
                  lang === "en"
                    ? "bg-surface-2 text-accent"
                    : "text-[#444] hover:text-[#888]"
                }`}
              >
                EN
              </button>
              <span className="text-border">|</span>
              <button
                onClick={() => setLang("th")}
                className={`px-3 py-1.5 transition-colors ${
                  lang === "th"
                    ? "bg-surface-2 text-accent"
                    : "text-[#444] hover:text-[#888]"
                }`}
              >
                TH
              </button>
            </div>

            {/* Health dot */}
            <div className="flex items-center gap-1.5">
              <div
                className={`h-1.5 w-1.5 rounded-full ${
                  health === "checking"
                    ? "bg-[#444]"
                    : health === "online"
                    ? "animate-pulse-slow bg-non-hate"
                    : "bg-hate"
                }`}
              />
              <span className="font-mono text-[10px] text-[#3a3a3a]">
                {t(lang, health === "checking" ? "checking" : health === "online" ? "online" : "offline")}
              </span>
            </div>
          </div>
        </div>

        {/* ── Input card ─────────────────────────────────────────── */}
        <div className="rounded-lg border border-border bg-surface p-4">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t(lang, "placeholder")}
            rows={4}
            disabled={isLoading}
            className="w-full resize-none bg-transparent font-body text-sm leading-relaxed text-[#ededed] placeholder-[#333] disabled:opacity-50"
          />

          <div className="mt-3 flex items-center justify-between">
            {/* Quota bar */}
            <div className="flex items-center gap-2">
              <div className="flex gap-[3px]">
                {Array.from({ length: DAILY_LIMIT }).map((_, i) => (
                  <div
                    key={i}
                    className={`h-1 w-3 rounded-sm transition-colors ${
                      i < quota.used ? "bg-accent opacity-80" : "bg-[#1e1e1e]"
                    }`}
                  />
                ))}
              </div>
              <span className="font-mono text-[10px] text-[#3a3a3a]">
                {quota.used}/{DAILY_LIMIT} {t(lang, "quotaLabel")}
              </span>
            </div>

            {/* Action row: hint + button */}
            <div className="flex items-center gap-3">
              <span className="hidden font-mono text-[10px] text-[#2e2e2e] sm:block">
                {t(lang, "hint")}
              </span>
              <button
                onClick={handleClassify}
                disabled={isLoading || !text.trim()}
                className="flex items-center gap-2 rounded bg-accent px-4 py-2 font-mono text-[11px] font-medium text-black transition-all hover:bg-amber-400 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-35"
              >
                {isLoading && (
                  <span className="h-3 w-3 animate-spin rounded-full border border-black border-t-transparent" />
                )}
                {isLoading ? t(lang, "classifying") : t(lang, "classify")}
              </button>
            </div>
          </div>
        </div>

        {/* ── Error ──────────────────────────────────────────────── */}
        {error && (
          <p className="animate-fade-in font-mono text-xs text-hate">{error}</p>
        )}

        {/* ── Result card ────────────────────────────────────────── */}
        {result && (
          <ResultCard
            result={result}
            lang={lang}
            onFeedback={handleFeedback}
            feedbackSent={feedbackSent}
          />
        )}

        {/* ── Examples accordion ─────────────────────────────────── */}
        {result && result.examples.length > 0 && (
          <ExamplesAccordion examples={result.examples} lang={lang} />
        )}

        {/* ── History ────────────────────────────────────────────── */}
        {history.length > 0 && (
          <HistoryPanel entries={history} lang={lang} />
        )}

      </div>
    </main>
  );
}
