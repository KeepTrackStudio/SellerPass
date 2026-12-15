import { SITE_URL } from "./site";

export type Guide = {
  slug: string;
  order: number;
  /** 페이지 H1 */
  h1: string;
  /** 검색 결과에 보일 제목 */
  metaTitle: string;
  /** 목록 카드에 쓰는 짧은 제목 */
  cardTitle: string;
  description: string;
  keywords: string[];
  /** 원고 파일 이름 (src/content/guides) */
  file: string;
  topic: string;
  takeaway: string;
  publishedAt: string;
  updatedAt: string;
};

export const GUIDES: Guide[] = [
  {
    slug: "taobao-aliexpress-excel-to-smartstore-bulk-upload",
    order: 1,
    h1: "타오바오·알리 엑셀을 스마트스토어 대량등록 양식으로 바꾸는 방법",
    metaTitle:
      "타오바오·알리 엑셀을 스마트스토어 대량등록 양식으로 바꾸는 방법 (8단계) | SellerPass",
    cardTitle: "타오바오·알리 엑셀을 스마트스토어 대량등록 양식으로 바꾸는 방법",
    description:
      "해외몰 상품 CSV·엑셀을 스마트스토어 일괄등록 양식으로 옮기는 8단계. 열 맞추기, 10원 단위 판매가, 이미지 준비, 업로드 실패 대응까지.",
    keywords: [
      "타오바오 엑셀 스마트스토어",
      "스마트스토어 대량등록 엑셀",
      "스마트스토어 상품 일괄등록 양식",
      "해외몰 상품 엑셀 변환",
      "알리익스프레스 엑셀 변환",
    ],
    file: "taobao-aliexpress-excel-to-smartstore-bulk-upload.md",
    topic: "해외몰 → 마켓 엑셀",
    takeaway: "열 매핑부터 업로드 실패 대응까지 8단계",
    publishedAt: "2026-12-16",
    updatedAt: "2026-12-16",
  },
  {
    slug: "coupang-product-name-banned-words-100-characters",
    order: 2,
    h1: "쿠팡 상품명 금지어·특수문자 정리 — 100자 안에서 반려 없이 등록하는 법",
    metaTitle: "쿠팡 상품명 금지어·특수문자 100자 정리 — 반려 없이 등록하는 법 | SellerPass",
    cardTitle: "쿠팡 상품명 금지어·특수문자 정리",
    description:
      "쿠팡 노출상품명 규칙 기준으로 금지 특수문자, 홍보 문구, 단어 반복, 100자 제한을 한 번에 정리하는 순서와 체크리스트.",
    keywords: [
      "쿠팡 상품명 금지어",
      "쿠팡 상품명 글자수",
      "쿠팡 윙 상품명 반려",
      "쿠팡 노출상품명 작성법",
      "구매대행 상품명 정리",
    ],
    file: "coupang-product-name-banned-words-100-characters.md",
    topic: "상품명 정제",
    takeaway: "금지 항목 표와 정리 5단계, 좋은 예·나쁜 예",
    publishedAt: "2026-12-16",
    updatedAt: "2026-12-16",
  },
  {
    slug: "purchase-agent-margin-calculator-formula",
    order: 3,
    h1: "구매대행 마진 계산과 판매가 공식 — 수수료·배송비 넣어 10원 단위로 뽑는 법",
    metaTitle: "구매대행 마진 계산과 판매가 공식 — 수수료·배송비 넣어 10원 단위로 뽑는 법 | SellerPass",
    cardTitle: "구매대행 마진 계산과 판매가 공식",
    description:
      "구매대행 판매가를 원가·환율·배송비·수수료·목표 마진율로 계산하는 공식과 예시. 놓치기 쉬운 비용 7가지와 마진율별 판매가 표.",
    keywords: [
      "구매대행 마진 계산",
      "구매대행 마진율 계산기",
      "해외구매대행 판매가 계산",
      "스마트스토어 수수료 마진",
      "위안 환율 판매가",
    ],
    file: "purchase-agent-margin-calculator-formula.md",
    topic: "판매가 계산",
    takeaway: "판매가 공식, 실제 계산 예시, 마진율별 표",
    publishedAt: "2026-12-16",
    updatedAt: "2026-12-16",
  },
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((guide) => guide.slug === slug);
}

export function guidePath(guide: Guide): string {
  return `/guide/${guide.slug}`;
}

export function guideUrl(guide: Guide): string {
  return `${SITE_URL}${guidePath(guide)}`;
}

/** 현재 글을 뺀 나머지 가이드 (관련 글 링크) */
export function relatedGuides(guide: Guide): Guide[] {
  return GUIDES.filter((item) => item.slug !== guide.slug);
}
