"use client";

import { copy, fill } from "../lib/copy";
import type { Locale } from "../lib/i18n";
import type { OptimizeMode } from "../lib/types";

interface Props {
  available: boolean | null;
  model: string;
  status: "idle" | "running" | "done" | "error";
  mode: OptimizeMode | null;
  message: string | null;
  optimizedCount: number;
  totalCount: number;
  residualCjk: number;
  disabled: boolean;
  locale: Locale;
  onRun: () => void;
  onReset: () => void;
}

export default function AiPanel({
  available,
  model,
  status,
  mode,
  message,
  optimizedCount,
  totalCount,
  residualCjk,
  disabled,
  locale,
  onRun,
  onReset,
}: Props) {
  const t = copy(locale).ai;
  const stateLabel =
    available === null
      ? t.stateIdle
      : available
        ? fill(t.stateOn, { model })
        : t.stateOff;

  const dotClass =
    available === null ? "bg-slate-400" : available ? "bg-emerald-400" : "bg-amber-400";

  return (
    <div className="panel p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-indigo-500/20 text-[11px] font-bold text-indigo-300">
            4
          </span>
          <h2 className="text-sm font-bold text-slate-100">{t.step}</h2>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-2.5 py-1 text-[10px] font-semibold text-slate-300">
          <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
          {stateLabel}
        </span>
      </div>

      <p className="text-[11px] leading-relaxed text-slate-400">
        {t.body}{" "}
        {available === false && (
          <span className="text-amber-200/90">{t.bodyNoKey}</span>
        )}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onRun}
          disabled={disabled || status === "running"}
          className="rounded-lg bg-indigo-500 px-3.5 py-2 text-xs font-bold text-white shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400 disabled:shadow-none"
        >
          {status === "running"
            ? t.running
            : available
              ? t.runGemini
              : t.runRule}
        </button>
        {optimizedCount > 0 && (
          <button
            type="button"
            onClick={onReset}
            className="rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:bg-white/5"
          >
            {t.undo}
          </button>
        )}
        <span className="text-[11px] text-slate-500">
          {optimizedCount > 0
            ? fill(t.applied, { n: optimizedCount, total: totalCount })
            : t.idleHint}
        </span>
      </div>

      {mode === "rule" && status === "done" && (
        <p className="mt-2 rounded-lg bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200 ring-1 ring-amber-500/25">
          {t.ruleNote}
          {residualCjk > 0 ? fill(t.ruleResidual, { n: residualCjk }) : ""}
        </p>
      )}
      {mode === "gemini" && status === "done" && (
        <p className="mt-2 rounded-lg bg-emerald-500/10 px-3 py-2 text-[11px] text-emerald-200 ring-1 ring-emerald-500/25">
          {fill(t.geminiNote, { model })}
        </p>
      )}
      {status === "error" && message && (
        <p className="mt-2 rounded-lg bg-rose-500/10 px-3 py-2 text-[11px] text-rose-200 ring-1 ring-rose-500/25">
          {message}
        </p>
      )}
      {status === "done" && message && mode === "gemini" && (
        <p className="mt-2 text-[11px] text-slate-500">{message}</p>
      )}
      <p className="mt-2 text-[10px] leading-relaxed text-slate-500">{t.privacy}</p>
    </div>
  );
}
