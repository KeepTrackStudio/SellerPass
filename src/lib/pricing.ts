import type {
  Currency,
  PriceSettings,
  RoundingMode,
  RowWarning,
} from "./types";
import type { Locale } from "./i18n";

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

/**
 * 반올림 단위. 원·엔은 1 단위, 달러·유로는 소수 2자리(센트)를 1 단위로 본다.
 * (scale 100 이면 "100원 미만 절사"가 "1달러 미만 절사"로 읽힌다.)
 */
export function roundingScale(currency: Currency): number {
  return currency === "KRW" || currency === "JPY" ? 1 : 100;
}

export function applyRounding(value: number, mode: RoundingMode, scale = 1): number {
  const scaled = value * scale;
  let rounded: number;
  switch (mode) {
    case "floor10":
      rounded = Math.floor(scaled / 10) * 10;
      break;
    case "floor100":
      rounded = Math.floor(scaled / 100) * 100;
      break;
    case "round10":
      rounded = Math.round(scaled / 10) * 10;
      break;
    case "round100":
      rounded = Math.round(scaled / 100) * 100;
      break;
    case "none":
    default:
      rounded = Math.round(scaled);
  }
  return rounded / scale;
}

export const ROUNDING_LABEL: Record<RoundingMode, string> = {
  none: "반올림 없음 (1원 단위)",
  floor10: "10원 미만 절사",
  floor100: "100원 미만 절사",
  round10: "10원 단위 반올림",
  round100: "100원 단위 반올림",
};

/** 영어 화면의 반올림 이름 (달러·유로처럼 소수 단위 통화 기준) */
export const ROUNDING_LABEL_EN: Record<RoundingMode, string> = {
  none: "No rounding (keep cents)",
  floor10: "Round down to 0.10",
  floor100: "Round down to whole",
  round10: "Nearest 0.10",
  round100: "Nearest whole",
};

export function roundingLabel(mode: RoundingMode, locale: Locale): string {
  return locale === "en" ? ROUNDING_LABEL_EN[mode] : ROUNDING_LABEL[mode];
}

export interface PricingInput {
  cost: number | null;
  /** 값 안에서 감지한 통화. 없으면 settings.currency 사용 */
  currencyInValue: Currency | null;
  /** 원본 열의 상품별 배송비(원가 통화) */
  sheetShipping: number | null;
  settings: PriceSettings;
  /** 경고 문구 언어 */
  locale?: Locale;
}

export interface PricingOutput {
  /** 판매 통화로 환산한 원가 */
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
  const locale: Locale = input.locale ?? "ko";
  const warnings: RowWarning[] = [];
  const currency = input.currencyInValue ?? settings.currency;
  const rate = Number.isFinite(settings.rates[currency])
    ? settings.rates[currency]
    : 1;
  const scale = roundingScale(settings.sellCurrency ?? "KRW");
  const round = (value: number) => Math.round(value * scale) / scale;

  const feeRate = Math.min(Math.max(settings.feeRate, 0), 0.95);
  const marginRate = Math.min(Math.max(settings.marginRate, 0), 0.95);

  let shippingKRW = Math.max(0, round(settings.baseShipping || 0));
  if (settings.useSheetShipping && input.sheetShipping !== null) {
    shippingKRW = Math.max(0, round(input.sheetShipping * rate));
  }

  if (input.cost === null || input.cost <= 0) {
    warnings.push({
      kind: "price",
      label:
        locale === "en"
          ? "Cost could not be read — price left at 0"
          : "원가를 읽지 못해 판매가 0원",
    });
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

  const costKRW = round(input.cost * rate);
  const denominator = 1 - feeRate - marginRate;
  if (denominator <= 0.05) {
    warnings.push({
      kind: "price",
      label:
        locale === "en"
          ? "Fee plus margin leaves no room for a price"
          : "수수료율+마진율이 100%에 가까워 판매가를 계산할 수 없음",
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
    applyRounding(base / denominator, settings.rounding, scale)
  );
  const marginKRW = round(sellingPrice * (1 - feeRate) - base);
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

/**
 * 영어 화면 기본 환율 — 판매 통화를 USD 로 두고, 원가 통화 1 단위가 몇 달러인지.
 * 사용자가 언제든 고칠 수 있는 참고 값이다.
 */
export const DEFAULT_RATES_EN: Record<Currency, number> = {
  CNY: 0.14,
  USD: 1,
  JPY: 0.0067,
  EUR: 1.08,
  KRW: 0.00072,
};
