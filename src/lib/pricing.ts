import type {
  Currency,
  PriceSettings,
  RoundingMode,
  RowWarning,
} from "./types";

/** 값 안에 들어 있는 통화 표기를 읽는다. (¥는 기본적으로 위안, 円/JPY 표기가 있으면 엔) */
export function detectCurrency(raw: string): Currency | null {
  const text = (raw ?? "").toString();
  const upper = text.toUpperCase();
  if (/\bCNY\b|\bRMB\b|人民币|人民幣|\b元\b|￥/.test(text) || upper.includes("CNY")) return "CNY";
  if (/\bUSD\b|US\s*\$|\$\s*\d|\b달러\b/.test(text) || upper.includes("USD")) return "USD";
  if (/\bJPY\b|日元|円|\b엔\b/.test(text) || upper.includes("JPY")) return "JPY";
  if (/\bEUR\b|€|유로/.test(text) || upper.includes("EUR")) return "EUR";
  if (/\bKRW\b|₩|[0-9]\s*원/.test(text)) return "KRW";
  if (/¥/.test(text)) return "CNY";
  if (/\$/.test(text)) return "USD";
  return null;
}

/** "¥1,299.00", "US $25.99", "129-159元" 같은 문자열에서 숫자만 뽑는다. */
export function parseAmount(raw: string | number | null | undefined): number | null {
  if (raw === null || raw === undefined) return null;
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : null;
  const text = raw.toString().replace(/\u00a0/g, " ");
  // 범위(129-159)는 첫 값 사용, 통화·단위 문자 제거 후 첫 숫자 덩어리
  const match = text.replace(/,/g, "").match(/-?\d+(?:\.\d+)?/);
  if (!match) return null;
  const value = Number.parseFloat(match[0]);
  return Number.isFinite(value) ? value : null;
}

export function applyRounding(value: number, mode: RoundingMode): number {
  switch (mode) {
    case "floor10":
      return Math.floor(value / 10) * 10;
    case "floor100":
      return Math.floor(value / 100) * 100;
    case "round10":
      return Math.round(value / 10) * 10;
    case "round100":
      return Math.round(value / 100) * 100;
    case "none":
    default:
      return Math.round(value);
  }
}

export const ROUNDING_LABEL: Record<RoundingMode, string> = {
  none: "반올림 없음 (1원 단위)",
  floor10: "10원 미만 절사",
  floor100: "100원 미만 절사",
  round10: "10원 단위 반올림",
  round100: "100원 단위 반올림",
};

export interface PricingInput {
  cost: number | null;
  /** 값 안에서 감지한 통화. 없으면 settings.currency 사용 */
  currencyInValue: Currency | null;
  /** 원본 열의 상품별 배송비(원 통화) */
  sheetShipping: number | null;
  settings: PriceSettings;
}

export interface PricingOutput {
  costKRW: number | null;
  currency: Currency | null;
  shippingKRW: number;
  sellingPrice: number;
  marginKRW: number;
  marginRate: number;
  warnings: RowWarning[];
}

/**
 * 판매가 = (원가 + 배송비) / (1 - 수수료율 - 목표마진율)
 * → 마켓 수수료를 떼고도 목표 마진율이 남는 가격.
 */
export function computePricing(input: PricingInput): PricingOutput {
  const { settings } = input;
  const warnings: RowWarning[] = [];
  const currency = input.currencyInValue ?? settings.currency;
  const rate = Number.isFinite(settings.rates[currency])
    ? settings.rates[currency]
    : 1;

  const feeRate = Math.min(Math.max(settings.feeRate, 0), 0.95);
  const marginRate = Math.min(Math.max(settings.marginRate, 0), 0.95);

  let shippingKRW = Math.max(0, Math.round(settings.baseShipping || 0));
  if (settings.useSheetShipping && input.sheetShipping !== null) {
    shippingKRW = Math.max(0, Math.round(input.sheetShipping * rate));
  }

  if (input.cost === null || input.cost <= 0) {
    warnings.push({ kind: "price", label: "원가를 읽지 못해 판매가 0원" });
    return {
      costKRW: null,
      currency,
      shippingKRW,
      sellingPrice: 0,
      marginKRW: 0,
      marginRate: 0,
      warnings,
    };
  }

  const costKRW = Math.round(input.cost * rate);
  const denominator = 1 - feeRate - marginRate;
  if (denominator <= 0.05) {
    warnings.push({
      kind: "price",
      label: "수수료율+마진율이 100%에 가까워 판매가를 계산할 수 없음",
    });
    return {
      costKRW,
      currency,
      shippingKRW,
      sellingPrice: 0,
      marginKRW: 0,
      marginRate: 0,
      warnings,
    };
  }

  const base = costKRW + shippingKRW;
  const sellingPrice = Math.max(
    0,
    applyRounding(base / denominator, settings.rounding)
  );
  const marginKRW = Math.round(sellingPrice * (1 - feeRate) - base);
  const realized = sellingPrice > 0 ? marginKRW / sellingPrice : 0;

  return {
    costKRW,
    currency,
    shippingKRW,
    sellingPrice,
    marginKRW,
    marginRate: realized,
    warnings,
  };
}

export const DEFAULT_RATES: Record<Currency, number> = {
  CNY: 195,
  USD: 1400,
  JPY: 9.4,
  EUR: 1520,
  KRW: 1,
};
