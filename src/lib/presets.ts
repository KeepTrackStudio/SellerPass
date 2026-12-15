export type PresetId =
  | "smartstore"
  | "coupang"
  | "generic"
  | "amazon"
  | "shopify"
  | "universal";

export type ColumnKey =
  | "name"
  | "price"
  | "costKRW"
  | "margin"
  | "marginRate"
  | "stock"
  | "image"
  | "detailUrl"
  | "brand"
  | "category"
  | "option"
  | "origin"
  | "code"
  | "weight"
  | "shipping"
  | "fixed";

export interface PresetColumn {
  header: string;
  key: ColumnKey;
  width: number;
  fixed?: string;
}

export interface Preset {
  id: PresetId;
  name: string;
  short: string;
  description: string;
  nameLimit: number;
  columns: PresetColumn[];
  note: string;
}

/** 한국 마켓 양식 (한국어 화면) */
export const PRESETS: Preset[] = [
  {
    id: "smartstore",
    name: "네이버 스마트스토어 양식",
    short: "스마트스토어",
    description: "상품명·판매가·재고·이미지·배송 등 등록 핵심 항목 순서",
    nameLimit: 100,
    columns: [
      { header: "상품명", key: "name", width: 46 },
      { header: "판매가", key: "price", width: 12 },
      { header: "재고수량", key: "stock", width: 10 },
      { header: "대표이미지", key: "image", width: 46 },
      { header: "상세정보 URL", key: "detailUrl", width: 40 },
      { header: "브랜드", key: "brand", width: 14 },
      { header: "카테고리", key: "category", width: 18 },
      { header: "원산지", key: "origin", width: 12 },
      { header: "배송비", key: "shipping", width: 10 },
      { header: "배송방법", key: "fixed", width: 16, fixed: "택배,소포,등기" },
      { header: "판매자 상품코드", key: "code", width: 18 },
      { header: "옵션", key: "option", width: 24 },
    ],
    note: "스마트스토어 대량등록은 판매자센터가 요구하는 필수 항목(카테고리 코드·부가세 유형·인증정보 등)이 더 있습니다. 이 파일은 상품 데이터 항목을 맞춰 주는 용도이고, 업로드 전 판매자센터 양식의 필수 열과 한 번 대조해 주세요.",
  },
  {
    id: "coupang",
    name: "쿠팡 윙(Wing) 양식",
    short: "쿠팡 윙",
    description: "등록상품명·판매가·재고·대표이미지·배송·옵션명 중심",
    nameLimit: 100,
    columns: [
      { header: "등록상품명", key: "name", width: 46 },
      { header: "판매가격", key: "price", width: 12 },
      { header: "재고수량", key: "stock", width: 10 },
      { header: "대표이미지URL", key: "image", width: 46 },
      { header: "브랜드", key: "brand", width: 14 },
      { header: "카테고리", key: "category", width: 18 },
      { header: "원산지", key: "origin", width: 12 },
      { header: "배송방법", key: "fixed", width: 12, fixed: "택배" },
      { header: "배송비", key: "shipping", width: 10 },
      { header: "옵션명", key: "option", width: 24 },
      { header: "등록상품ID", key: "code", width: 18 },
      { header: "상품 상세 URL", key: "detailUrl", width: 40 },
    ],
    note: "쿠팡 윙 대량등록은 카테고리 추천(카테고리 코드), 인증·고시정보가 추가로 필요합니다. 이 파일은 상품 기본 정보를 윙 양식 순서로 정리한 것이고, 업로드 전 윙의 템플릿 버전과 열 이름을 확인해 주세요.",
  },
  {
    id: "generic",
    name: "범용 통합 양식",
    short: "범용",
    description: "원가·마진까지 함께 남기는 셀러 내부 관리용 양식",
    nameLimit: 120,
    columns: [
      { header: "상품명", key: "name", width: 46 },
      { header: "판매가", key: "price", width: 12 },
      { header: "원가(KRW)", key: "costKRW", width: 12 },
      { header: "예상 마진", key: "margin", width: 12 },
      { header: "마진율", key: "marginRate", width: 10 },
      { header: "재고", key: "stock", width: 8 },
      { header: "대표이미지", key: "image", width: 46 },
      { header: "상세URL", key: "detailUrl", width: 40 },
      { header: "브랜드", key: "brand", width: 14 },
      { header: "카테고리", key: "category", width: 18 },
      { header: "옵션", key: "option", width: 24 },
      { header: "원산지", key: "origin", width: 12 },
      { header: "무게", key: "weight", width: 10 },
      { header: "판매자코드", key: "code", width: 18 },
    ],
    note: "정해진 마켓이 없을 때 쓰는 양식입니다. 판매가·원가·마진이 한 표에 남아 소싱 검토용으로도 쓸 수 있습니다.",
  },
];

/** 글로벌 셀러용 마켓 업로드 양식 (영어 화면) */
export const PRESETS_EN: Preset[] = [
  {
    id: "amazon",
    name: "Amazon flat file style",
    short: "Amazon",
    description: "Title, price, quantity, main image, SKU and variation — the core listing fields",
    nameLimit: 200,
    columns: [
      { header: "Title", key: "name", width: 60 },
      { header: "Standard Price", key: "price", width: 14 },
      { header: "Quantity", key: "stock", width: 10 },
      { header: "Main Image URL", key: "image", width: 46 },
      { header: "Product URL", key: "detailUrl", width: 40 },
      { header: "Brand", key: "brand", width: 16 },
      { header: "Recommended Category", key: "category", width: 24 },
      { header: "Country of Origin", key: "origin", width: 16 },
      { header: "Shipping", key: "shipping", width: 12 },
      { header: "Fulfillment", key: "fixed", width: 14, fixed: "Merchant" },
      { header: "Seller SKU", key: "code", width: 20 },
      { header: "Variation", key: "option", width: 24 },
    ],
    note: "A marketplace flat file needs more than product data: category IDs, item type keywords, compliance and safety attributes are required by the seller portal. Use this sheet to get the product fields in order, then check it against the template version your account requires before uploading.",
  },
  {
    id: "shopify",
    name: "Shopify product CSV style",
    short: "Shopify",
    description: "Title, variant price, inventory, image source, vendor and option value",
    nameLimit: 255,
    columns: [
      { header: "Title", key: "name", width: 60 },
      { header: "Variant Price", key: "price", width: 14 },
      { header: "Variant Inventory Qty", key: "stock", width: 16 },
      { header: "Image Src", key: "image", width: 46 },
      { header: "Product URL", key: "detailUrl", width: 40 },
      { header: "Vendor", key: "brand", width: 16 },
      { header: "Product Category", key: "category", width: 24 },
      { header: "Country of Origin", key: "origin", width: 16 },
      { header: "Shipping", key: "shipping", width: 12 },
      { header: "Fulfillment", key: "fixed", width: 14, fixed: "manual" },
      { header: "Variant SKU", key: "code", width: 20 },
      { header: "Option1 Value", key: "option", width: 22 },
    ],
    note: "Shopify import wants one row per variant plus handle, option names and SEO fields. This sheet gives you the title, price, SKU and option columns in the order the importer expects; fill the handle column before importing.",
  },
  {
    id: "universal",
    name: "Universal sourcing sheet",
    short: "Universal",
    description: "Keeps cost, margin and price in one sheet for your own sourcing review",
    nameLimit: 200,
    columns: [
      { header: "Title", key: "name", width: 60 },
      { header: "Price", key: "price", width: 12 },
      { header: "Cost", key: "costKRW", width: 12 },
      { header: "Estimated Margin", key: "margin", width: 16 },
      { header: "Margin %", key: "marginRate", width: 12 },
      { header: "Stock", key: "stock", width: 10 },
      { header: "Image URL", key: "image", width: 46 },
      { header: "Product URL", key: "detailUrl", width: 40 },
      { header: "Brand", key: "brand", width: 16 },
      { header: "Category", key: "category", width: 22 },
      { header: "Variant", key: "option", width: 22 },
      { header: "Country of Origin", key: "origin", width: 16 },
      { header: "Weight", key: "weight", width: 10 },
      { header: "SKU", key: "code", width: 18 },
    ],
    note: "Use this when you sell on more than one marketplace. Price, cost and margin stay in one row, so the sheet doubles as a sourcing review.",
  },
];

export function presetsFor(locale: "ko" | "en"): Preset[] {
  return locale === "en" ? PRESETS_EN : PRESETS;
}

export function defaultPresetFor(locale: "ko" | "en"): PresetId {
  return locale === "en" ? "amazon" : "smartstore";
}

export function getPreset(id: PresetId): Preset {
  return (
    PRESETS.find((preset) => preset.id === id) ??
    PRESETS_EN.find((preset) => preset.id === id) ??
    PRESETS[0]
  );
}
