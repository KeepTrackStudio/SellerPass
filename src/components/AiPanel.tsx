"use client";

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
  onRun,
  onReset,
}: Props) {
  const stateLabel =
    available === null
      ? "상태 확인 중"
      : available
        ? `Gemini 연결됨 · ${model}`
        : "Gemini 키 미연결 · 기본 정제 모드";

  const dotClass =
    available === null
      ? "bg-slate-400"
      : available
        ? "bg-emerald-400"
        : "bg-amber-400";

  return (
    <div className="panel p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-indigo-500/20 text-[11px] font-bold text-indigo-300">
            4
          </span>
          <h2 className="text-sm font-bold text-slate-100">
            AI 상품명 · 옵션 번역 최적화
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-2.5 py-1 text-[10px] font-semibold text-slate-300">
          <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
          {stateLabel}
        </span>
      </div>

      <p className="text-[11px] leading-relaxed text-slate-400">
        중국어·영문 상품명을 한국 마켓 검색에 맞는 이름으로 바꿉니다. 금지어·과장
        문구·도매용 문구를 빼고 핵심 키워드를 앞에 배치합니다.{" "}
        {available === false && (
          <span className="text-amber-200/90">
            지금은 <code className="rounded bg-white/10 px-1">GEMINI_API_KEY</code> 가
            없어 내장 사전 기반 정제 엔진으로 동작합니다. 키를 넣으면 같은 버튼이
            Gemini 번역으로 바뀝니다.
          </span>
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
            ? "최적화 중…"
            : available
              ? "Gemini로 상품명 최적화"
              : "내장 엔진으로 상품명 정제"}
        </button>
        {optimizedCount > 0 && (
          <button
            type="button"
            onClick={onReset}
            className="rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:bg-white/5"
          >
            최적화 결과 되돌리기
          </button>
        )}
        <span className="text-[11px] text-slate-500">
          {optimizedCount > 0
            ? `${optimizedCount}건 최적화 적용됨 (전체 ${totalCount}건)`
            : "실행 전에는 원문 상품명을 그대로 정제합니다"}
        </span>
      </div>

      {mode === "rule" && status === "done" && (
        <p className="mt-2 rounded-lg bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200 ring-1 ring-amber-500/25">
          현재 <strong>기본 정제 모드</strong>(규칙 기반)로 처리했습니다. Gemini 키를
          연결하면 번역 품질이 올라갑니다.
          {residualCjk > 0 &&
            ` 사전에 없는 중국어 단어가 ${residualCjk}건 남아 있습니다.`}
        </p>
      )}
      {mode === "gemini" && status === "done" && (
        <p className="mt-2 rounded-lg bg-emerald-500/10 px-3 py-2 text-[11px] text-emerald-200 ring-1 ring-emerald-500/25">
          Gemini({model})로 상품명을 최적화했습니다.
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
      <p className="mt-2 text-[10px] leading-relaxed text-slate-500">
        AI 최적화를 실행할 때만 상품명·옵션 텍스트가 Gemini API로 전송됩니다. 파일
        자체는 전송되지 않고, 변환·엑셀 생성은 브라우저에서 처리됩니다.
      </p>
    </div>
  );
}
