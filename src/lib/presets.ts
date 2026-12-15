export type PresetId = "smartstore" | "coupang" | "generic";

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

export function getPreset(id: PresetId): Preset {
  return PRESETS.find((preset) => preset.id === id) ?? PRESETS[0];
}
