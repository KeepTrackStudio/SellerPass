import { lightClean, sanitizeProductName } from "./sanitize";
import { computePricing, detectCurrency, parseAmount } from "./pricing";
import type { Locale } from "./i18n";
import type {
  Mapping,
  PriceSettings,
  Product,
  RowWarning,
  SourceTable,
  WarningKind,
} from "./types";

function cell(row: string[], index: number | null | undefined): string {
  if (typeof index !== "number") return "";
  return (row[index] ?? "").toString().trim();
}

export interface BuildOptions {
  /** 상품명 길이 제한 (프리셋) */
  limit: number;
  forbidden: string[];
  /** AI/규칙 엔진으로 다시 만든 상품명 (행 인덱스 → 이름) */
  overrides?: Record<number, string>;
  /** 경고·기본값 문구 언어 */
  locale?: Locale;
}

/**
 * 원본 표 + 매핑 + 가격 설정 → 마켓에 올릴 상품 행.
 * 브라우저에서 돌고, 테스트에서도 그대로 호출한다.
 */
export function buildProducts(
  table: SourceTable,
  mapping: Mapping,
  settings: PriceSettings,
  options: BuildOptions
): Product[] {
  const priceHeader = cell(table.headers as unknown as string[], mapping.price);
  const headerCurrency = detectCurrency(priceHeader);

  return table.rows.map((row, index) => {
    const rawName = cell(row, mapping.name);
    const override = options.overrides?.[index];
    const sourceName = override ?? rawName;

    const sanitized = sanitizeProductName(sourceName, {
      limit: options.limit,
      forbidden: options.forbidden,
      locale: options.locale,
    });

    const warnings: RowWarning[] = [...sanitized.warnings];

    const priceRaw = cell(row, mapping.price);
    const cost = parseAmount(priceRaw);
    const valueCurrency = detectCurrency(priceRaw) ?? headerCurrency;
    const shippingRaw = cell(row, mapping.shipping);
    const sheetShipping = parseAmount(shippingRaw);

    const pricing = computePricing({
      cost,
      currencyInValue: valueCurrency,
      sheetShipping,
      settings,
      locale: options.locale,
    });
    warnings.push(...pricing.warnings);

    const stockRaw = cell(row, mapping.stock);
    const stockValue = Number.parseInt(stockRaw.replace(/[^\d-]/g, ""), 10);
    const stock = Number.isFinite(stockValue) && stockValue >= 0 ? stockValue : 100;
    if (!Number.isFinite(stockValue)) {
      warnings.push({
        kind: "missing",
        label:
          options.locale === "en"
            ? "No stock value — filled with 100"
            : "재고 미입력 → 100으로 채움",
      });
    }

    return {
      no: index + 1,
      rawName,
      name: sanitized.value,
      options: lightClean(cell(row, mapping.option)),
      cost,
      currency: pricing.currency,
      costKRW: pricing.costKRW,
      shippingKRW: pricing.shippingKRW,
      sellingPrice: pricing.sellingPrice,
      marginKRW: pricing.marginKRW,
      marginRate: pricing.marginRate,
      stock,
      image: cell(row, mapping.image),
      detailUrl: cell(row, mapping.detailUrl),
      brand: lightClean(cell(row, mapping.brand)),
      category: lightClean(cell(row, mapping.category)),
      code: cell(row, mapping.code),
      origin: lightClean(cell(row, mapping.origin)),
      weight: lightClean(cell(row, mapping.weight)),
      warnings,
      optimized: Boolean(override && override !== rawName),
      source: row,
    };
  });
}

export interface Summary {
  total: number;
  flagged: number;
  byKind: Record<WarningKind, number>;
  totalCostKRW: number;
  avgPrice: number;
  avgMarginRate: number;
}

export function summarize(products: Product[]): Summary {
  const byKind: Record<WarningKind, number> = {
    forbidden: 0,
    special: 0,
    space: 0,
    duplicate: 0,
    length: 0,
    missing: 0,
    price: 0,
  };
  let flagged = 0;
  let totalCostKRW = 0;
  let priceSum = 0;
  let marginSum = 0;

  for (const product of products) {
    if (product.warnings.length > 0) flagged += 1;
    for (const warning of product.warnings) byKind[warning.kind] += 1;
    totalCostKRW += product.costKRW ?? 0;
    priceSum += product.sellingPrice;
    marginSum += product.marginRate;
  }

  return {
    total: products.length,
    flagged,
    byKind,
    totalCostKRW,
    avgPrice: products.length ? Math.round((priceSum / products.length) * 100) / 100 : 0,
    avgMarginRate: products.length ? marginSum / products.length : 0,
  };
}
