"use client";

import { copy, fill } from "../lib/copy";
import type { Locale } from "../lib/i18n";
import { currencyLabel, formatMoney } from "../lib/money";
import { presetsFor, type PresetId } from "../lib/presets";
import { DEFAULT_RATES, DEFAULT_RATES_EN, roundingLabel } from "../lib/pricing";
import {
  CURRENCIES,
  type Currency,
  type PriceSettings,
  type RoundingMode,
} from "../lib/types";

interface Props {
  presetId: PresetId;
  onPreset: (id: PresetId) => void;
  settings: PriceSettings;
  onSettings: (next: PriceSettings) => void;
  forbiddenText: string;
  onForbiddenText: (value: string) => void;
  nameLimit: number;
  presetNote: string;
  locale: Locale;
}

const ROUNDING_OPTIONS_EN: RoundingMode[] = [
  "none",
  "floor10",
  "round10",
  "floor100",
  "round100",
];

const ROUNDING_OPTIONS_KO: RoundingMode[] = [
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
  locale,
}: Props) {
  const t = copy(locale).settings;
  const presets = presetsFor(locale);
  const sellCurrency: Currency = settings.sellCurrency ?? "KRW";
  const roundingOptions = locale === "en" ? ROUNDING_OPTIONS_EN : ROUNDING_OPTIONS_KO;
  const sellRates = locale === "en" ? DEFAULT_RATES_EN : DEFAULT_RATES;

  const update = (patch: Partial<PriceSettings>) => onSettings({ ...settings, ...patch });

  const changeSellCurrency = (next: Currency) => {
    // 판매 통화를 바꾸면 기본 환율로 한 번 맞춰 준다 (사용자가 다시 고칠 수 있다).
    update({ sellCurrency: next, rates: { ...sellRates } });
  };

  return (
    <div className="panel p-4 sm:p-5">
      <div className="mb-3 flex items-center gap-2">
        <span className="grid h-6 w-6 place-items-center rounded-full bg-indigo-500/20 text-[11px] font-bold text-indigo-300">
          2
        </span>
        <h2 className="text-sm font-bold text-slate-100">{t.step}</h2>
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        {presets.map((preset) => {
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
            {t.currency}
          </label>
          <select
            id="currency"
            className="field"
            value={settings.currency}
            onChange={(event) => update({ currency: event.target.value as Currency })}
          >
            {CURRENCIES.map((currency) => (
              <option key={currency} value={currency}>
                {currencyLabel(currency, locale)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label" htmlFor="rate">
            {fill(t.rate, { currency: settings.currency })}
          </label>
          <input
            id="rate"
            type="number"
            min={0}
            step="0.0001"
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
          <label className="label" htmlFor="sellCurrency">
            {locale === "en" ? "Selling currency" : "판매 통화"}
          </label>
          <select
            id="sellCurrency"
            className="field"
            value={sellCurrency}
            onChange={(event) => changeSellCurrency(event.target.value as Currency)}
          >
            {CURRENCIES.map((currency) => (
              <option key={currency} value={currency}>
                {currencyLabel(currency, locale)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label" htmlFor="margin">
            {t.margin}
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
            {t.fee}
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
            {t.baseShipping}
          </label>
          <input
            id="baseShipping"
            type="number"
            min={0}
            step={locale === "en" ? "0.1" : "100"}
            className="field"
            value={settings.baseShipping}
            onChange={(event) =>
              update({ baseShipping: Math.max(0, Number(event.target.value) || 0) })
            }
          />
        </div>

        <div>
          <label className="label" htmlFor="rounding">
            {t.rounding}
          </label>
          <select
            id="rounding"
            className="field"
            value={settings.rounding}
            onChange={(event) => update({ rounding: event.target.value as RoundingMode })}
          >
            {roundingOptions.map((mode) => (
              <option key={mode} value={mode}>
                {roundingLabel(mode, locale)}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <span className="label">{t.shippingCalc}</span>
          <label className="flex h-[38px] items-center gap-2 rounded-lg border border-white/10 bg-slate-950/60 px-3 text-xs text-slate-300">
            <input
              type="checkbox"
              className="h-3.5 w-3.5 accent-indigo-500"
              checked={settings.useSheetShipping}
              onChange={(event) => update({ useSheetShipping: event.target.checked })}
            />
            {t.useSheetShipping}
          </label>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-400">
        <span>
          {t.nameLimit}{" "}
          <strong className="text-slate-200">
            {fill(t.nameLimitUnit, { n: nameLimit })}
          </strong>
        </span>
        <span>{t.formula}</span>
        <span>
          {locale === "en" ? "Shipping now" : "현재 배송비"}:{" "}
          <strong className="text-slate-200">
            {formatMoney(settings.baseShipping, locale, sellCurrency)}
          </strong>
        </span>
      </div>

      <details className="mt-3 rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2">
        <summary className="cursor-pointer text-[11px] font-semibold text-slate-300">
          {fill(t.forbiddenSummary, {
            n: forbiddenText.split(/[\n,]/).filter((w) => w.trim()).length,
          })}
        </summary>
        <p className="mt-2 text-[11px] text-slate-500">{t.forbiddenHelp}</p>
        <textarea
          className="field mt-2 h-28 font-mono text-[11px] leading-relaxed"
          value={forbiddenText}
          onChange={(event) => onForbiddenText(event.target.value)}
        />
      </details>
    </div>
  );
}
