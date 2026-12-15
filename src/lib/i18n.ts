/**
 * 언어(locale) 기본 정의.
 * 한국어는 기존 경로 그대로("/"), 영어는 "/en" 아래에 둔다.
 */
export type Locale = "ko" | "en";

export const LOCALES: Locale[] = ["ko", "en"];

/** 화면에 보이는 언어 이름 */
export const LOCALE_NAME: Record<Locale, string> = {
  ko: "KO",
  en: "EN",
};

/** 언어별 <html lang> 값 */
export const HTML_LANG: Record<Locale, string> = {
  ko: "ko",
  en: "en",
};

/** 루트 기준 경로에 언어 접두사를 붙인다. (en: "/en", ko: "") */
export function localePrefix(locale: Locale): string {
  return locale === "en" ? "/en" : "";
}

/**
 * 언어별 경로를 만든다.
 * localeHref("en", "/") → "/en", localeHref("en", "/#faq") → "/en#faq"
 */
export function localeHref(locale: Locale, path: string): string {
  const prefix = localePrefix(locale);
  if (!prefix) return path;
  if (path === "/" || path === "") return prefix;
  if (path.startsWith("/#")) return `${prefix}${path.slice(1)}`;
  if (path.startsWith("#")) return `${prefix}/${path}`.replace("//#", "/#");
  return `${prefix}${path.startsWith("/") ? "" : "/"}${path}`;
}

/** 반대 언어 */
export function otherLocale(locale: Locale): Locale {
  return locale === "ko" ? "en" : "ko";
}
