"use client";

import { copy, fill } from "../lib/copy";
import type { Locale } from "../lib/i18n";
import { formatMoney, formatNumber } from "../lib/money";
import { WARNING_COLOR, type Currency, type Product } from "../lib/types";

interface Props {
  products: Product[];
  nameLimit: number;
  locale: Locale;
  sellCurrency: Currency;
}

const MAX_ROWS = 50;

function money(value: number | null, locale: Locale, currency: Currency): string {
  if (value === null) return "-";
  return formatMoney(value, locale, currency);
}

export default function PreviewTable({ products, nameLimit, locale, sellCurrency }: Props) {
  const t = copy(locale).preview;
  const visible = products.slice(0, MAX_ROWS);
  const numberLocale = locale === "ko" ? "ko-KR" : "en-US";

  return (
    <div className="panel overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-indigo-500/20 text-[11px] font-bold text-indigo-300">
            5
          </span>
          <h2 className="text-sm font-bold text-slate-100">{t.step}</h2>
        </div>
        <span className="text-[11px] text-slate-400">
          {products.length > MAX_ROWS
            ? fill(t.shown, { n: MAX_ROWS, total: formatNumber(products.length, locale) })
            : fill(t.totalRows, { n: formatNumber(products.length, locale) })}
        </span>
      </div>

      <div className="scroll-thin max-h-[32rem] overflow-auto">
        <table className="w-full min-w-[62rem] border-collapse text-left text-xs">
          <thead className="sticky top-0 z-10 bg-slate-900/95 backdrop-blur">
            <tr className="text-[10px] uppercase tracking-wide text-slate-400">
              <th className="w-10 px-3 py-2 font-semibold">{t.no}</th>
              <th className="px-3 py-2 font-semibold">{fill(t.name, { n: nameLimit })}</th>
              <th className="w-36 px-3 py-2 font-semibold">{t.option}</th>
              <th className="w-24 px-3 py-2 text-right font-semibold">{t.cost}</th>
              <th className="w-24 px-3 py-2 text-right font-semibold">{t.shipping}</th>
              <th className="w-28 px-3 py-2 text-right font-semibold">{t.price}</th>
              <th className="w-20 px-3 py-2 text-right font-semibold">{t.margin}</th>
              <th className="w-16 px-3 py-2 text-right font-semibold">{t.stock}</th>
              <th className="w-56 px-3 py-2 font-semibold">{t.warnings}</th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-10 text-center text-slate-500">
                  {t.empty}
                </td>
              </tr>
            )}
            {visible.map((product) => {
              const changed = product.name !== product.rawName;
              const severe = product.warnings.some((warning) => warning.kind === "price");
              return (
                <tr
                  key={product.no}
                  className={`border-t border-white/5 align-top transition hover:bg-white/[0.03] ${
                    severe ? "bg-rose-500/[0.04]" : ""
                  }`}
                >
                  <td className="px-3 py-2.5 text-slate-500">{product.no}</td>
                  <td className="max-w-[26rem] px-3 py-2.5">
                    <div className="flex items-start gap-1.5">
                      <span className="font-semibold leading-relaxed text-slate-100">
                        {product.name || <span className="text-rose-300">{t.noName}</span>}
                      </span>
                      {product.optimized && (
                        <span className="mt-0.5 shrink-0 rounded bg-violet-500/20 px-1 py-0.5 text-[9px] font-bold text-violet-300">
                          {t.optimized}
                        </span>
                      )}
                    </div>
                    {changed && product.rawName && (
                      <p className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-slate-500">
                        {t.original} {product.rawName}
                      </p>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-[11px] text-slate-300">
                    {product.options || <span className="text-slate-600">-</span>}
                  </td>
                  <td className="px-3 py-2.5 text-right text-slate-300">
                    {product.cost !== null
                      ? `${product.cost.toLocaleString(numberLocale)} ${product.currency ?? ""}`
                      : "-"}
                    {product.costKRW !== null && (
                      <span className="block text-[10px] text-slate-500">
                        {money(product.costKRW, locale, sellCurrency)}
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-right text-slate-400">
                    {money(product.shippingKRW, locale, sellCurrency)}
                  </td>
                  <td className="px-3 py-2.5 text-right font-bold text-emerald-300">
                    {product.sellingPrice > 0
                      ? money(product.sellingPrice, locale, sellCurrency)
                      : "-"}
                  </td>
                  <td className="px-3 py-2.5 text-right text-slate-300">
                    {product.sellingPrice > 0
                      ? `${(product.marginRate * 100).toFixed(1)}%`
                      : "-"}
                  </td>
                  <td className="px-3 py-2.5 text-right text-slate-400">{product.stock}</td>
                  <td className="px-3 py-2.5">
                    <div className="flex flex-wrap gap-1">
                      {product.warnings.length === 0 && (
                        <span className="text-[10px] text-slate-600">{t.clean}</span>
                      )}
                      {product.warnings.map((warning, index) => (
                        <span
                          key={`${warning.kind}-${index}`}
                          title={warning.detail}
                          className={`rounded px-1.5 py-0.5 text-[9px] font-semibold ring-1 ${WARNING_COLOR[warning.kind]}`}
                        >
                          {warning.label}
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
