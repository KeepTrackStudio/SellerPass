"use client";

import { WARNING_COLOR, type Product } from "../lib/types";

interface Props {
  products: Product[];
  nameLimit: number;
}

const MAX_ROWS = 50;
const won = new Intl.NumberFormat("ko-KR");

function money(value: number | null): string {
  if (value === null) return "-";
  return won.format(value) + "원";
}

export default function PreviewTable({ products, nameLimit }: Props) {
  const visible = products.slice(0, MAX_ROWS);

  return (
    <div className="panel overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-indigo-500/20 text-[11px] font-bold text-indigo-300">
            5
          </span>
          <h2 className="text-sm font-bold text-slate-100">변환 결과 미리보기</h2>
        </div>
        <span className="text-[11px] text-slate-400">
          {products.length > MAX_ROWS
            ? `상위 ${MAX_ROWS}행 표시 · 전체 ${products.length.toLocaleString("ko-KR")}행은 파일에 모두 담깁니다`
            : `${products.length.toLocaleString("ko-KR")}행`}
        </span>
      </div>

      <div className="scroll-thin max-h-[32rem] overflow-auto">
        <table className="w-full min-w-[62rem] border-collapse text-left text-xs">
          <thead className="sticky top-0 z-10 bg-slate-900/95 backdrop-blur">
            <tr className="text-[10px] uppercase tracking-wide text-slate-400">
              <th className="w-10 px-3 py-2 font-semibold">#</th>
              <th className="px-3 py-2 font-semibold">최종 상품명 ({nameLimit}자)</th>
              <th className="w-36 px-3 py-2 font-semibold">옵션</th>
              <th className="w-24 px-3 py-2 text-right font-semibold">원가</th>
              <th className="w-24 px-3 py-2 text-right font-semibold">배송비</th>
              <th className="w-28 px-3 py-2 text-right font-semibold">판매가</th>
              <th className="w-20 px-3 py-2 text-right font-semibold">마진율</th>
              <th className="w-16 px-3 py-2 text-right font-semibold">재고</th>
              <th className="w-56 px-3 py-2 font-semibold">정제 경고</th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-10 text-center text-slate-500">
                  파일을 올리면 변환 결과가 여기에 표시됩니다.
                </td>
              </tr>
            )}
            {visible.map((product) => {
              const changed = product.name !== product.rawName;
              const severe = product.warnings.some(
                (warning) => warning.kind === "price"
              );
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
                        {product.name || (
                          <span className="text-rose-300">(상품명 없음)</span>
                        )}
                      </span>
                      {product.optimized && (
                        <span className="mt-0.5 shrink-0 rounded bg-violet-500/20 px-1 py-0.5 text-[9px] font-bold text-violet-300">
                          최적화
                        </span>
                      )}
                    </div>
                    {changed && product.rawName && (
                      <p className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-slate-500">
                        원문: {product.rawName}
                      </p>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-[11px] text-slate-300">
                    {product.options || <span className="text-slate-600">-</span>}
                  </td>
                  <td className="px-3 py-2.5 text-right text-slate-300">
                    {product.cost !== null
                      ? `${product.cost.toLocaleString("ko-KR")} ${product.currency ?? ""}`
                      : "-"}
                    {product.costKRW !== null && (
                      <span className="block text-[10px] text-slate-500">
                        {money(product.costKRW)}
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-right text-slate-400">
                    {money(product.shippingKRW)}
                  </td>
                  <td className="px-3 py-2.5 text-right font-bold text-emerald-300">
                    {product.sellingPrice > 0
                      ? money(product.sellingPrice)
                      : "-"}
                  </td>
                  <td className="px-3 py-2.5 text-right text-slate-300">
                    {product.sellingPrice > 0
                      ? `${(product.marginRate * 100).toFixed(1)}%`
                      : "-"}
                  </td>
                  <td className="px-3 py-2.5 text-right text-slate-400">
                    {product.stock}
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex flex-wrap gap-1">
                      {product.warnings.length === 0 && (
                        <span className="text-[10px] text-slate-600">이상 없음</span>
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
