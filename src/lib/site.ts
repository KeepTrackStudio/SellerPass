/** 사이트 기본 정보. 가이드 페이지와 구조화 데이터에서 함께 쓴다. */
import type { Locale } from "./i18n";

export const SITE_URL = "https://seller-pass.vercel.app";
export const SITE_NAME = "SellerPass";
export const SITE_PUBLISHER = "KeepTrackStudio";
export const SITE_PUBLISHER_URL = "https://keeptrackstudio.github.io/";
export const SITE_EMAIL = "oyc2902@gmail.com";

/** 언어별 canonical · hreflang */
export function alternatesFor(locale: Locale) {
  return {
    canonical: locale === "en" ? "/en" : "/",
    languages: {
      ko: "/",
      en: "/en",
      "x-default": "/",
    },
  };
}

/** hreflang 값을 <link> 태그로 직접 넣을 때 쓰는 목록 */
export const HREFLANG_LINKS = [
  { hrefLang: "ko", href: `${SITE_URL}/` },
  { hrefLang: "en", href: `${SITE_URL}/en` },
  { hrefLang: "x-default", href: `${SITE_URL}/` },
];
