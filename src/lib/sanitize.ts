import type { RowWarning } from "./types";
import type { Locale } from "./i18n";

/**
 * 자주 걸리는 마켓 금지·과장 표현. 사용자가 UI에서 수정할 수 있다.
 * (스마트스토어/쿠팡 모두 과장·최상급·보장성 표현을 문제 삼는다.)
 */
export const DEFAULT_FORBIDDEN_WORDS = [
  "최저가",
  "최저",
  "최고가",
  "최고",
  "1위",
  "판매1위",
  "완판",
  "품절임박",
  "마감임박",
  "한정수량",
  "당일발송",
  "무료배송",
  "정품보장",
  "정품",
  "공식",
  "100%",
  "무조건",
  "절대",
  "완벽",
  "특가",
  "파격",
  "역대급",
  "국내유일",
  "세계최초",
  "전액환불",
  // 해외몰 원문에 자주 붙는 판매 문구(구매대행 상품명에 그대로 남는 경우가 많다)
  "正品",
  "原装",
  "正品保证",
  "特价",
  "爆款",
  "热卖",
  "包邮",
  "限时特价",
  "秒杀",
  "促销",
  "best seller",
  "free shipping",
  "hot sale",
];

/**
 * 영어권 마켓(아마존·쇼피파이·이베이 등)에서 반려·노출 제한 사유가 되는 표현.
 * 영어 화면의 기본 금지어 목록이다.
 */
export const DEFAULT_FORBIDDEN_WORDS_EN = [
  "best seller",
  "bestseller",
  "best-selling",
  "free shipping",
  "free delivery",
  "hot sale",
  "sale",
  "discount",
  "clearance",
  "limited time",
  "limited stock",
  "while stocks last",
  "selling fast",
  "top rated",
  "#1",
  "number one",
  "world's best",
  "guaranteed",
  "guarantee",
  "100%",
  "risk free",
  "money back",
  "cheapest",
  "lowest price",
  "genuine",
  "authentic",
  "official",
  "original",
  "premium quality",
  "high quality",
  "eco-friendly",
  "non-toxic",
  "fda approved",
  "antibacterial",
  "anti-bacterial",
  "cure",
  "miracle",
  "wholesale",
  "dropship",
];

export function forbiddenDefaults(locale: Locale): string[] {
  return locale === "en" ? DEFAULT_FORBIDDEN_WORDS_EN : DEFAULT_FORBIDDEN_WORDS;
}

export function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * 문자/숫자/공백과 마켓에서 안전한 기호(- / ( ) . , + & ' %)만 남기고
 * 이모지·전각기호·장식 문자·중문 괄호를 걷어낸다.
 */
const UNSAFE_CHARS = /[^\p{L}\p{N}\s\-/().,+&'%]/gu;

export interface SanitizeResult {
  value: string;
  warnings: RowWarning[];
}

export function sanitizeProductName(
  raw: string,
  opts: { limit: number; forbidden: string[]; locale?: Locale }
): SanitizeResult {
  const locale: Locale = opts.locale ?? "ko";
  const warnings: RowWarning[] = [];
  const original = (raw ?? "").toString();

  // 1) 자모/전각 정규화 (전각 영문·숫자·％ → 반각)
  let value = original.normalize("NFKC");

  // 2) 허용하지 않는 문자 제거
  let specialCount = 0;
  value = value.replace(UNSAFE_CHARS, () => {
    specialCount += 1;
    return " ";
  });
  if (specialCount > 0) {
    warnings.push({
      kind: "special",
      label:
        locale === "en"
          ? `Removed ${specialCount} symbol(s)`
          : `특수문자·이모지 ${specialCount}자 제거`,
    });
  }

  // 3) 금지어 제거
  const hit: string[] = [];
  for (const word of opts.forbidden) {
    const trimmed = (word ?? "").trim();
    if (!trimmed) continue;
    const re = new RegExp(escapeRegExp(trimmed), "gi");
    if (re.test(value)) {
      value = value.replace(re, " ");
      hit.push(trimmed);
    }
  }
  if (hit.length > 0) {
    warnings.push({
      kind: "forbidden",
      label:
        locale === "en"
          ? `Removed ${hit.length} banned phrase(s)`
          : `금지어 ${hit.length}개 제거`,
      detail: hit.join(", "),
    });
  }

  // 4) 과다 공백 정리
  const beforeSpace = value;
  value = value.replace(/[\s\u00a0\u3000]+/g, " ").trim();
  if (
    /[\t\n\r\u00a0\u3000]| {2,}/.test(beforeSpace) ||
    beforeSpace !== beforeSpace.trim()
  ) {
    warnings.push({
      kind: "space",
      label: locale === "en" ? "Normalised spacing" : "과다 공백 정리",
    });
  }

  // 5) 붙어 있는 중복 단어 정리
  const tokens = value.split(" ").filter(Boolean);
  const deduped = tokens.filter(
    (token, i) => i === 0 || token.toLowerCase() !== tokens[i - 1].toLowerCase()
  );
  if (deduped.length !== tokens.length) {
    warnings.push({
      kind: "duplicate",
      label:
        locale === "en"
          ? `Removed ${tokens.length - deduped.length} repeated word(s)`
          : `중복 단어 ${tokens.length - deduped.length}개 정리`,
    });
    value = deduped.join(" ");
  }

  // 6) 앞뒤 기호 정리 + 짝이 맞지 않는 괄호 제거
  value = value
    .replace(/^[\s\-/(),.+&']+/, "")
    .replace(/[\s\-/(),.+&']+$/, "")
    .replace(/\s+/g, " ")
    .trim();
  value = dropUnmatchedBrackets(value)
    .replace(/\s+/g, " ")
    .trim();

  // 7) 길이 제한
  const chars = Array.from(value);
  if (chars.length > opts.limit) {
    value = chars.slice(0, opts.limit).join("");
    value = dropUnmatchedBrackets(value)
      .replace(/[\s\-/(),.+&']+$/, "")
      .replace(/\s+/g, " ")
      .trim();
    warnings.push({
      kind: "length",
      label:
        locale === "en"
          ? `Trimmed to ${opts.limit} characters`
          : `${opts.limit}자 초과분 잘라냄`,
    });
  }

  if (!value) {
    warnings.push({
      kind: "missing",
      label: locale === "en" ? "Title is empty" : "상품명이 비어 있음",
    });
  }

  return { value, warnings };
}

/** 길이를 자르거나 특수문자를 지우면서 짝이 깨진 괄호를 정리한다. */
export function dropUnmatchedBrackets(text: string): string {
  let result = text;
  const pairs: [string, string][] = [
    ["(", ")"],
    ["[", "]"],
    ["{", "}"],
  ];
  for (const [open, close] of pairs) {
    let extra =
      result.split(open).length - result.split(close).length;
    while (extra > 0) {
      const index = result.lastIndexOf(open);
      if (index === -1) break;
      const hasClose = result.indexOf(close, index) !== -1;
      if (hasClose) break;
      result = result.slice(0, index) + result.slice(index + 1);
      extra -= 1;
    }
  }
  return result;
}

/** 옵션명은 번역 없이 공백/특수문자만 가볍게 정리한다. */
export function lightClean(raw: string): string {
  return (raw ?? "")
    .toString()
    .normalize("NFKC")
    .replace(/\s+/g, " ")
    .trim();
}
