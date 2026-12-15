import { CANONICAL_KEYS } from "./types";
import type { CanonicalKey, Mapping } from "./types";

/**
 * 해외몰(타오바오·알리·아마존)과 국내 셀러 파일에서 흔히 쓰는 헤더 이름.
 * 중국어·영문·한글 표기를 모두 넣어 자동 매핑 정확도를 높인다.
 */
const SYNONYMS: Record<CanonicalKey, string[]> = {
  name: [
    "상품명",
    "상품 명",
    "제품명",
    "품명",
    "상품이름",
    "title",
    "product name",
    "productname",
    "name",
    "product title",
    "item name",
    "goods name",
    "商品名称",
    "商品名",
    "商品标题",
    "标题",
    "品名",
    "商品",
    "宝贝名称",
  ],
  price: [
    "가격",
    "판매가",
    "원가",
    "공급가",
    "도매가",
    "매입가",
    "단가",
    "판매가격",
    "price",
    "cost",
    "supply price",
    "wholesale price",
    "unit price",
    "selling price",
    "价格",
    "售价",
    "单价",
    "采购价",
    "批发价",
    "卖价",
    "成本价",
    "人民币",
  ],
  shipping: [
    "배송비",
    "배송 비용",
    "국제배송비",
    "배송료",
    "shipping",
    "shipping fee",
    "shipping cost",
    "freight",
    "delivery fee",
    "运费",
    "快递费",
    "物流费",
    "国际运费",
  ],
  option: [
    "옵션",
    "옵션명",
    "색상",
    "사이즈",
    "규격",
    "옵션정보",
    "option",
    "options",
    "variant",
    "variation",
    "variant name",
    "color",
    "size",
    "规格",
    "颜色",
    "尺寸",
    "型号",
    "款式",
    "属性",
  ],
  image: [
    "이미지",
    "이미지url",
    "대표이미지",
    "썸네일",
    "이미지주소",
    "image",
    "image url",
    "imageurl",
    "img",
    "thumbnail",
    "photo",
    "picture",
    "图片",
    "主图",
    "图片链接",
    "商品图片",
    "图片地址",
    "主图链接",
  ],
  detailUrl: [
    "상세url",
    "상품url",
    "상세페이지",
    "링크",
    "상품링크",
    "url",
    "link",
    "product url",
    "detail url",
    "product link",
    "链接",
    "商品链接",
    "详情链接",
    "商品地址",
    "宝贝链接",
  ],
  brand: ["브랜드", "브랜드명", "brand", "brand name", "品牌", "商标"],
  category: [
    "카테고리",
    "분류",
    "카테고리아이디",
    "category",
    "category name",
    "类别",
    "类目",
    "商品分类",
    "分类",
  ],
  stock: [
    "재고",
    "재고수량",
    "수량",
    "재고량",
    "stock",
    "quantity",
    "qty",
    "inventory",
    "库存",
    "库存数量",
    "可售数量",
  ],
  code: [
    "상품코드",
    "판매자코드",
    "상품번호",
    "코드",
    "sku",
    "sku code",
    "item no",
    "item number",
    "product code",
    "货号",
    "商品编码",
    "商品编号",
    "编码",
  ],
  origin: [
    "원산지",
    "제조국",
    "생산국",
    "origin",
    "country of origin",
    "made in",
    "产地",
    "原产地",
    "生产国",
  ],
  weight: ["무게", "중량", "weight", "net weight", "重量", "净重", "毛重"],
};

export function normalizeHeader(header: string): string {
  return (header ?? "")
    .toString()
    .normalize("NFKC")
    .toLowerCase()
    // (CNY), [필수] 같은 부가 표기는 매칭에서 제외
    .replace(/\([^)]*\)|\[[^\]]*\]|（[^）]*）|【[^】]*】/g, " ")
    .replace(/[\s_\-./:·•|]+/g, "")
    .trim();
}

function scoreOne(header: string, synonym: string): number {
  const h = normalizeHeader(header);
  const s = normalizeHeader(synonym);
  if (!h || !s) return 0;
  if (h === s) return 100;
  if (h.startsWith(s) || h.endsWith(s)) return 75;
  if (h.includes(s)) return 60;
  if (s.includes(h) && h.length >= 2) return 40;
  return 0;
}

export function scoreField(header: string, field: CanonicalKey): number {
  let best = 0;
  for (const synonym of SYNONYMS[field]) {
    const score = scoreOne(header, synonym);
    if (score > best) best = score;
  }
  if (best > 0) {
    // 짧고 깔끔한 헤더일수록 신뢰도 가산
    best += Math.max(0, 5 - Math.floor(normalizeHeader(header).length / 4));
  }
  return best;
}

export interface AutoMapResult {
  mapping: Mapping;
  scores: Partial<Record<CanonicalKey, number>>;
  matched: CanonicalKey[];
}

/**
 * 점수가 높은 (필드, 컬럼) 조합부터 그리디하게 배정한다.
 * 한 컬럼이 두 필드에 동시에 배정되지 않는다.
 */
export function autoMap(headers: string[]): AutoMapResult {
  const candidates: { field: CanonicalKey; index: number; score: number }[] = [];
  for (const field of CANONICAL_KEYS) {
    headers.forEach((header, index) => {
      const score = scoreField(header, field);
      if (score > 0) candidates.push({ field, index, score });
    });
  }
  candidates.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const la = normalizeHeader(headers[a.index]).length;
    const lb = normalizeHeader(headers[b.index]).length;
    if (la !== lb) return la - lb;
    return a.index - b.index;
  });

  const mapping: Mapping = {};
  const scores: Partial<Record<CanonicalKey, number>> = {};
  const usedColumns = new Set<number>();

  for (const candidate of candidates) {
    if (mapping[candidate.field] !== undefined) continue;
    if (usedColumns.has(candidate.index)) continue;
    mapping[candidate.field] = candidate.index;
    scores[candidate.field] = candidate.score;
    usedColumns.add(candidate.index);
  }

  return {
    mapping,
    scores,
    matched: CANONICAL_KEYS.filter((key) => typeof mapping[key] === "number"),
  };
}

export function missingRequired(mapping: Mapping): CanonicalKey[] {
  return ["name", "price"].filter(
    (key) => typeof mapping[key as CanonicalKey] !== "number"
  ) as CanonicalKey[];
}
