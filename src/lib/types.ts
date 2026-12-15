/**
 * SellerPass 공용 타입.
 * 클라이언트(브라우저)에서 도는 변환 파이프라인과 API 라우트가 함께 쓴다.
 */

export const CURRENCIES = ["CNY", "USD", "JPY", "EUR", "KRW"] as const;
export type Currency = (typeof CURRENCIES)[number];

export const CURRENCY_LABEL: Record<Currency, string> = {
  CNY: "CNY ¥ 위안",
  USD: "USD $ 달러",
  JPY: "JPY ¥ 엔",
  EUR: "EUR € 유로",
  KRW: "KRW ₩ 원",
};

export const CURRENCY_SYMBOL: Record<Currency, string> = {
  CNY: "¥",
  USD: "$",
  JPY: "¥",
  EUR: "€",
  KRW: "₩",
};

/** 국내 마켓 양식으로 옮길 때 쓰는 표준 필드 */
export const CANONICAL_KEYS = [
  "name",
  "price",
  "shipping",
  "option",
  "image",
  "detailUrl",
  "brand",
  "category",
  "stock",
  "code",
  "origin",
  "weight",
] as const;
export type CanonicalKey = (typeof CANONICAL_KEYS)[number];

export interface FieldMeta {
  key: CanonicalKey;
  label: string;
  hint: string;
  required?: boolean;
}

export const FIELDS_KO: FieldMeta[] = [
  { key: "name", label: "상품명", hint: "해외몰 원문 상품명 (정제·번역 대상)", required: true },
  { key: "price", label: "원가/공급가", hint: "해외몰 판매가 또는 도매가 (통화 자동 인식)", required: true },
  { key: "shipping", label: "상품별 배송비", hint: "국제배송비가 열에 있으면 매핑 (없으면 기본 배송비 사용)" },
  { key: "option", label: "옵션/규격", hint: "색상·사이즈·용량 등" },
  { key: "image", label: "대표 이미지 URL", hint: "http(s) 이미지 주소" },
  { key: "detailUrl", label: "상세/원상품 URL", hint: "원본 상품 페이지 주소" },
  { key: "brand", label: "브랜드", hint: "" },
  { key: "category", label: "카테고리", hint: "" },
  { key: "stock", label: "재고수량", hint: "없으면 100으로 채웁니다" },
  { key: "code", label: "판매자 상품코드", hint: "SKU·상품번호" },
  { key: "origin", label: "원산지", hint: "미입력 시 중국으로 채웁니다" },
  { key: "weight", label: "무게", hint: "" },
];

/** 영어 화면에서 쓰는 표준 필드 이름 */
export const FIELDS_EN: FieldMeta[] = [
  { key: "name", label: "Title", hint: "Supplier title (gets cleaned and shortened)", required: true },
  { key: "price", label: "Cost / supply price", hint: "Supplier or wholesale price (currency is detected)", required: true },
  { key: "shipping", label: "Item shipping", hint: "Map an international shipping column, or use the default shipping" },
  { key: "option", label: "Variant / option", hint: "Colour, size, volume" },
  { key: "image", label: "Main image URL", hint: "http(s) image address" },
  { key: "detailUrl", label: "Product URL", hint: "Original supplier product page" },
  { key: "brand", label: "Brand", hint: "" },
  { key: "category", label: "Category", hint: "" },
  { key: "stock", label: "Stock", hint: "Filled with 100 when empty" },
  { key: "code", label: "Seller SKU", hint: "SKU or item number" },
  { key: "origin", label: "Country of origin", hint: "Filled with CN when empty" },
  { key: "weight", label: "Weight", hint: "" },
];

export const FIELDS = FIELDS_KO;

/** 화면 언어에 맞는 표준 필드 목록 */
export function fieldsFor(locale: "ko" | "en"): FieldMeta[] {
  return locale === "en" ? FIELDS_EN : FIELDS_KO;
}

/** 표준 필드 → 원본 파일 컬럼 인덱스. null/undefined 는 미매핑 */
export type Mapping = Partial<Record<CanonicalKey, number | null>>;

export type WarningKind =
  | "forbidden"
  | "special"
  | "space"
  | "duplicate"
  | "length"
  | "missing"
  | "price";

export interface RowWarning {
  kind: WarningKind;
  label: string;
  detail?: string;
}

export const WARNING_COLOR: Record<WarningKind, string> = {
  forbidden: "bg-rose-500/15 text-rose-300 ring-rose-500/30",
  special: "bg-amber-500/15 text-amber-300 ring-amber-500/30",
  space: "bg-sky-500/15 text-sky-300 ring-sky-500/30",
  duplicate: "bg-violet-500/15 text-violet-300 ring-violet-500/30",
  length: "bg-orange-500/15 text-orange-300 ring-orange-500/30",
  missing: "bg-slate-500/15 text-slate-300 ring-slate-500/30",
  price: "bg-rose-500/15 text-rose-300 ring-rose-500/30",
};

export type RoundingMode = "none" | "floor10" | "floor100" | "round10" | "round100";

export interface PriceSettings {
  /** 원가 통화 (값에서 통화를 못 찾았을 때 사용) */
  currency: Currency;
  /**
   * 환율: 원가 통화 1 단위당 판매 통화 값.
   * 한국 화면은 판매 통화가 KRW 라서 "1 CNY = 195원" 처럼 읽힌다.
   */
  rates: Record<Currency, number>;
  /** 판매(표시) 통화. 없으면 KRW (한국 마켓). */
  sellCurrency?: Currency;
  /** 목표 마진율 (0.3 = 30%) */
  marginRate: number;
  /** 마켓 수수료율 (0.1 = 10%) */
  feeRate: number;
  /** 열에 배송비가 없거나 비었을 때 쓰는 기본 배송비(원) */
  baseShipping: number;
  /** 원본 파일의 상품별 배송비를 쓸지 */
  useSheetShipping: boolean;
  rounding: RoundingMode;
}

export interface SourceTable {
  headers: string[];
  rows: string[][];
  fileName?: string;
  sheetName?: string;
  /** 원본 파일에서 읽은 시트 이름들 */
  sheetNames?: string[];
}

export interface Product {
  no: number;
  rawName: string;
  name: string;
  options: string;
  cost: number | null;
  currency: Currency | null;
  costKRW: number | null;
  shippingKRW: number;
  sellingPrice: number;
  marginKRW: number;
  marginRate: number;
  stock: number;
  image: string;
  detailUrl: string;
  brand: string;
  category: string;
  code: string;
  origin: string;
  weight: string;
  warnings: RowWarning[];
  /** AI(또는 규칙 엔진)로 이름을 다시 만든 행인지 */
  optimized: boolean;
  source: string[];
}

export interface OptimizeItem {
  id: string;
  title: string;
  options?: string;
}

export type OptimizeMode = "gemini" | "rule";

export interface OptimizeResponse {
  mode: OptimizeMode;
  model: string;
  reason?: string;
  results: { id: string; name: string }[];
  message?: string;
}

export interface OptimizeStatus {
  aiAvailable: boolean;
  model: string;
  mode: OptimizeMode;
}
