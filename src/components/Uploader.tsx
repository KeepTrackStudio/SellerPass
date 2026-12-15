"use client";

import { useRef, useState } from "react";
import { copy } from "../lib/copy";
import type { Locale } from "../lib/i18n";
import type { SourceTable } from "../lib/types";

interface UploaderProps {
  table: SourceTable | null;
  file: File | null;
  busy: boolean;
  error: string | null;
  locale: Locale;
  onFile: (file: File) => void;
  onSheet: (sheetName: string) => void;
  onSample: () => void;
  onReset: () => void;
}

export default function Uploader({
  table,
  file,
  busy,
  error,
  locale,
  onFile,
  onSheet,
  onSample,
  onReset,
}: UploaderProps) {
  const t = copy(locale).uploader;
  const numberLocale = locale === "ko" ? "ko-KR" : "en-US";
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function handleFiles(files: FileList | null) {
    const picked = files?.[0];
    if (picked) onFile(picked);
  }

  return (
    <div className="panel p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-indigo-500/20 text-[11px] font-bold text-indigo-300">
            1
          </span>
          <h2 className="text-sm font-bold text-slate-100">{t.step}</h2>
        </div>
        {table && (
          <button
            type="button"
            onClick={onReset}
            className="rounded-md px-2 py-1 text-[11px] font-semibold text-slate-400 transition hover:bg-white/5 hover:text-slate-200"
          >
            {t.reset}
          </button>
        )}
      </div>

      {!table ? (
        <div
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            handleFiles(event.dataTransfer.files);
          }}
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") inputRef.current?.click();
          }}
          className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-8 text-center transition ${
            dragging
              ? "border-indigo-400 bg-indigo-500/10"
              : "border-white/15 bg-slate-950/40 hover:border-indigo-400/60 hover:bg-slate-900/50"
          }`}
        >
          <span className="text-2xl" aria-hidden>
            📄
          </span>
          <p className="text-sm font-semibold text-slate-100">{t.drop}</p>
          <p className="text-[11px] text-slate-400">{t.dropHint}</p>
          <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
            <span className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-slate-100">
              {t.choose}
            </span>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onSample();
              }}
              className="rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30 transition hover:bg-emerald-500/25"
            >
              {t.sample}
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-white/10 bg-slate-950/50 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-100">
                {table.fileName ?? t.loaded}
              </p>
              <p className="text-[11px] text-slate-400">
                {table.rows.length.toLocaleString(numberLocale)} {t.rows} × {table.headers.length}{" "}
                {t.cols}
                {table.sheetName ? ` · ${t.sheet} “${table.sheetName}”` : ""}
                {file
                  ? ` · ${Math.max(1, Math.round(file.size / 1024))}KB`
                  : ` · ${t.sampleTag}`}
              </p>
            </div>
            {table.sheetNames && table.sheetNames.length > 1 && (
              <label className="flex items-center gap-2 text-[11px] text-slate-400">
                {t.sheet}
                <select
                  className="field w-auto py-1 text-xs"
                  value={table.sheetName ?? table.sheetNames[0]}
                  onChange={(event) => onSheet(event.target.value)}
                >
                  {table.sheetNames.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
          <div className="mt-2 flex gap-1.5 overflow-hidden">
            {table.headers.slice(0, 8).map((header) => (
              <span
                key={header}
                className="max-w-[9rem] truncate rounded-md bg-white/5 px-2 py-1 text-[10px] text-slate-400"
              >
                {header}
              </span>
            ))}
            {table.headers.length > 8 && (
              <span className="rounded-md bg-white/5 px-2 py-1 text-[10px] text-slate-500">
                +{table.headers.length - 8}
              </span>
            )}
          </div>
        </div>
      )}

      {busy && <p className="mt-2 text-xs text-indigo-300">{t.busy}</p>}
      {error && (
        <p className="mt-2 rounded-lg bg-rose-500/10 px-3 py-2 text-xs text-rose-300 ring-1 ring-rose-500/30">
          {error}
        </p>
      )}

      <input
        ref={inputRef}
        type="file"
        accept=".csv,.xlsx,.xls,.tsv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
        className="hidden"
        onChange={(event) => {
          handleFiles(event.target.files);
          event.target.value = "";
        }}
      />
    </div>
  );
}
