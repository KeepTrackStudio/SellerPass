"use client";

import { copy, fill } from "../lib/copy";
import type { Locale } from "../lib/i18n";
import { fieldsFor, type CanonicalKey, type Mapping } from "../lib/types";

interface Props {
  headers: string[];
  mapping: Mapping;
  scores: Partial<Record<CanonicalKey, number>>;
  missing: CanonicalKey[];
  locale: Locale;
  onChange: (key: CanonicalKey, index: number | null) => void;
  onAuto: () => void;
}

export default function MappingPanel({
  headers,
  mapping,
  scores,
  missing,
  locale,
  onChange,
  onAuto,
}: Props) {
  const t = copy(locale).mapping;
  const fields = fieldsFor(locale);
  const mappedCount = fields.filter(
    (field) => typeof mapping[field.key] === "number"
  ).length;

  return (
    <div className="panel p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-indigo-500/20 text-[11px] font-bold text-indigo-300">
            3
          </span>
          <h2 className="text-sm font-bold text-slate-100">{t.step}</h2>
          <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
            {fill(t.autoCount, { mapped: mappedCount, total: fields.length })}
          </span>
        </div>
        <button
          type="button"
          onClick={onAuto}
          className="rounded-lg border border-white/15 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 transition hover:bg-white/5"
        >
          {t.reRun}
        </button>
      </div>

      <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
        {fields.map((field) => {
          const index = mapping[field.key];
          const isMapped = typeof index === "number";
          const isMissing = missing.includes(field.key);
          const score = scores[field.key] ?? 0;
          return (
            <div key={field.key}>
              <div className="mb-1 flex items-center justify-between gap-2">
                <label className="label mb-0" htmlFor={`map-${field.key}`}>
                  {field.label}
                  {field.required && <span className="ml-0.5 text-rose-400">*</span>}
                </label>
                {isMapped && score >= 40 && (
                  <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300">
                    {t.auto}
                  </span>
                )}
              </div>
              <select
                id={`map-${field.key}`}
                className={`field ${isMissing ? "border-rose-500/60" : ""}`}
                value={isMapped ? String(index) : ""}
                onChange={(event) =>
                  onChange(
                    field.key,
                    event.target.value === "" ? null : Number(event.target.value)
                  )
                }
              >
                <option value="">{t.none}</option>
                {headers.map((header, headerIndex) => (
                  <option key={`${header}-${headerIndex}`} value={headerIndex}>
                    {headerIndex + 1}. {header || fill(t.column, { n: headerIndex + 1 })}
                  </option>
                ))}
              </select>
              {field.hint && (
                <p className="mt-0.5 text-[10px] leading-snug text-slate-500">{field.hint}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
