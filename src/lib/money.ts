import type { Currency } from "./types";
import type { Locale } from "./i18n";

/** 통화 선택 목록에 보이는 이름 */
export function currencyLabel(currency: Currency, locale: Locale): string {
  if (locale === "en") {
    const names: Record<Currency, string> = {
      CNY: "CNY ¥ — Chinese yuan",
      USD: "USD $ — US dollar",
      JPY: "JPY ¥ — Japanese yen",
      EUR: "EUR € — Euro",
      KRW: "KRW ₩ — Korean won",
    };
    return names[currency];
  }
  const names: Record<Currency, string> = {
    CNY: "CNY ¥ 위안",
    USD: "USD $ 달러",
    JPY: "JPY ¥ 엔",
    EUR: "EUR € 유로",
    KRW: "KRW ₩ 원",
  };
  return names[currency];
}

/** 금액 표시. 한국어+원은 "12,300원", 그 밖에는 통화 기호를 붙인다. */
export function formatMoney(
  value: number,
  locale: Locale,
  currency: Currency = "KRW"
): string {
  if (currency === "KRW" && locale === "ko") {
    return `${Math.round(value).toLocaleString("ko-KR")}원`;
  }
  const fractionDigits = currency === "KRW" || currency === "JPY" ? 0 : 2;
  try {
    return new Intl.NumberFormat(locale === "ko" ? "ko-KR" : "en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    }).format(value);
  } catch {
    return `${value.toLocaleString("en-US")} ${currency}`;
  }
}

/** 숫자만 (단위 없이) */
export function formatNumber(value: number, locale: Locale): string {
  return value.toLocaleString(locale === "ko" ? "ko-KR" : "en-US");
}
