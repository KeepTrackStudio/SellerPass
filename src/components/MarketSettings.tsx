"use client";

import {
  CURRENCIES,
  CURRENCY_LABEL,
  type Currency,
  type PriceSettings,
  type RoundingMode,
} from "../lib/types";
import { ROUNDING_LABEL } from "../lib/pricing";
import { PRESETS, type PresetId } from "../lib/presets";

interface Props {
  presetId: PresetId;
  onPreset: (id: PresetId) => void;
  settings: PriceSettings;
  onSettings: (next: PriceSettings) => void;
  forbiddenText: string;
  onForbiddenText: (value: string) => void;
  nameLimit: number;
  presetNote: string;
}

const ROUNDING_OPTIONS: RoundingMode[] = [
  "none",
  "floor10",
  "floor100",
  "round10",
  "round100",
];

export default function MarketSettings({
  presetId,
  onPreset,
  settings,
  onSettings,
  forbiddenText,
  onForbiddenText,
  nameLimit,
  presetNote,
}: Props) {
  const update = (patch: Partial<PriceSettings>) =>
    onSettings({ ...settings, ...patch });

  return (
    <div className="panel p-4 sm:p-5">
      <div className="mb-3 flex items-center gap-2">
        <span className="grid h-6 w-6 place-items-center rounded-full bg-indigo-500/20 text-[11px] font-bold text-indigo-300">
          2
        </span>
        <h2 className="text-sm font-bold text-slate-100">출력 양식 · 마진 설정</h2>
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        {PRESETS.map((preset) => {
          const active = preset.id === presetId;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onPreset(preset.id)}
              aria-pressed={active}
              className={`rounded-xl border p-3 text-left transition ${
                active
                  ? "border-indigo-400/70 bg-indigo-500/15 ring-1 ring-indigo-400/40"
                  : "border-white/10 bg-slate-950/40 hover:border-white/25"
              }`}
            >
              <span
                className={`text-xs font-bold ${active ? "text-indigo-200" : "text-slate-200"}`}
              >
                {preset.name}
              </span>
              <span className="mt-1 block text-[11px] leading-relaxed text-slate-400">
                {preset.description}
              </span>
            </button>
          );
        })}
      </div>

      <p className="mt-2 rounded-lg bg-amber-500/5 px-3 py-2 text-[11px] leading-relaxed text-amber-200/80 ring-1 ring-amber-500/20">
        {presetNote}
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="label" htmlFor="currency">
            원가 통화
          </label>
          <select
            id="currency"
            className="field"
            value={settings.currency}
            onChange={(event) =>
              update({ currency: event.target.value as Currency })
            }
          >
            {CURRENCIES.map((currency) => (
              <option key={currency} value={currency}>
                {CURRENCY_LABEL[currency]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label" htmlFor="rate">
            환율 (1 {settings.currency} = ?원)
          </label>
          <input
            id="rate"
            type="number"
            min={0}
            step="0.01"
            className="field"
            value={settings.rates[settings.currency]}
            onChange={(event) =>
              update({
                rates: {
                  ...settings.rates,
                  [settings.currency]: Number(event.target.value) || 0,
                },
              })
            }
          />
        </div>

        <div>
          <label className="label" htmlFor="margin">
            목표 마진율 (%)
          </label>
          <input
            id="margin"
            type="number"
            min={0}
            max={90}
            step="1"
            className="field"
            value={Math.round(settings.marginRate * 1000) / 10}
            onChange={(event) =>
              update({
                marginRate: Math.min(
                  0.9,
                  Math.max(0, (Number(event.target.value) || 0) / 100)
                ),
              })
            }
          />
        </div>

        <div>
          <label className="label" htmlFor="fee">
            마켓 수수료율 (%)
          </label>
          <input
            id="fee"
            type="number"
            min={0}
            max={60}
            step="0.5"
            className="field"
            value={Math.round(settings.feeRate * 1000) / 10}
            onChange={(event) =>
              update({
                feeRate: Math.min(
                  0.6,
                  Math.max(0, (Number(event.target.value) || 0) / 100)
                ),
              })
            }
          />
        </div>

        <div>
          <label className="label" htmlFor="baseShipping">
            기본 배송비 (원)
          </label>
          <input
            id="baseShipping"
            type="number"
            min={0}
            step="100"
            className="field"
            value={settings.baseShipping}
            onChange={(event) =>
              update({ baseShipping: Math.max(0, Number(event.target.value) || 0) })
            }
          />
        </div>

        <div>
          <label className="label" htmlFor="rounding">
            판매가 반올림
          </label>
          <select
            id="rounding"
            className="field"
            value={settings.rounding}
            onChange={(event) =>
              update({ rounding: event.target.value as RoundingMode })
            }
          >
            {ROUNDING_OPTIONS.map((mode) => (
              <option key={mode} value={mode}>
                {ROUNDING_LABEL[mode]}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <span className="label">배송비 계산</span>
          <label className="flex h-[38px] items-center gap-2 rounded-lg border border-white/10 bg-slate-950/60 px-3 text-xs text-slate-300">
            <input
              type="checkbox"
              className="h-3.5 w-3.5 accent-indigo-500"
              checked={settings.useSheetShipping}
              onChange={(event) =>
                update({ useSheetShipping: event.target.checked })
              }
            />
            파일의 상품별 배송비를 환율로 환산해 사용
          </label>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-400">
        <span>
          상품명 제한:{" "}
          <strong className="text-slate-200">{nameLimit}자</strong>
        </span>
        <span>
          판매가 = (원가 + 배송비) ÷ (1 − 수수료율 − 마진율), 원 단위 반올림
        </span>
      </div>

      <details className="mt-3 rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2">
        <summary className="cursor-pointer text-[11px] font-semibold text-slate-300">
          금지어 목록 수정 ({forbiddenText.split(/[\n,]/).filter((w) => w.trim()).length}개)
        </summary>
        <p className="mt-2 text-[11px] text-slate-500">
          한 줄에 하나씩. 상품명에서 이 단어가 나오면 자동으로 지우고 경고 배지를
          표시합니다. (과장·최상급·보장 표현은 마켓에서 문제가 됩니다.)
        </p>
        <textarea
          className="field mt-2 h-28 font-mono text-[11px] leading-relaxed"
          value={forbiddenText}
          onChange={(event) => onForbiddenText(event.target.value)}
        />
      </details>
    </div>
  );
}
