import type { Metadata } from "next";
import Link from "next/link";

import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { guidePath, GUIDES } from "@/lib/guides";
import { readingMinutes } from "@/lib/guide-content";
import { SITE_NAME, SITE_PUBLISHER, SITE_PUBLISHER_URL, SITE_URL } from "@/lib/site";

const TITLE = "셀러 실무 가이드 3편 — 엑셀 변환·상품명 정리·마진 계산 | SellerPass";
const DESCRIPTION =
  "해외몰 상품 엑셀을 스마트스토어 양식으로 바꾸는 8단계, 쿠팡 상품명 금지어 정리, 구매대행 마진 계산 공식까지. SellerPass가 정리한 셀러 실무 가이드 모음.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "스마트스토어 대량등록 엑셀",
    "쿠팡 상품명 금지어",
    "구매대행 마진 계산",
    "해외몰 상품 엑셀 변환",
    "SellerPass 가이드",
  ],
  alternates: { canonical: "/guide" },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: `${SITE_URL}/guide`,
    siteName: SITE_NAME,
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary",
    title: TITLE,
    description: DESCRIPTION,
  },
  robots: { index: true, follow: true },
};

export default function GuideIndexPage() {
  const listJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "SellerPass 셀러 실무 가이드",
    description: DESCRIPTION,
    url: `${SITE_URL}/guide`,
    inLanguage: "ko",
    publisher: {
      "@type": "Organization",
      name: SITE_PUBLISHER,
      url: SITE_PUBLISHER_URL,
    },
    hasPart: GUIDES.map((guide) => ({
      "@type": "Article",
      headline: guide.h1,
      description: guide.description,
      url: `${SITE_URL}${guidePath(guide)}`,
      datePublished: guide.publishedAt,
      dateModified: guide.updatedAt,
    })),
  };

  return (
    <div className="relative isolate overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -top-40 -z-10 h-[30rem] bg-[radial-gradient(60%_60%_at_50%_0%,rgba(99,102,241,0.28),transparent_70%)]"
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(listJsonLd) }}
      />
      <SiteHeader />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
        <nav aria-label="위치" className="text-[11px] font-semibold text-slate-500">
          <Link href="/" className="transition hover:text-slate-300">
            홈
          </Link>
          <span aria-hidden className="mx-2">
            /
          </span>
          <span className="text-slate-300">가이드</span>
        </nav>

        <header className="mt-5 max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold text-slate-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            셀러 실무 가이드 · {GUIDES.length}편
          </span>
          <h1 className="mt-4 text-2xl font-black leading-[1.2] tracking-tight text-white sm:text-4xl">
            엑셀 변환·상품명 정리·마진 계산,
            <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-indigo-300 via-sky-300 to-emerald-300 bg-clip-text text-transparent">
              순서대로 정리한 가이드
            </span>
          </h1>
          <p className="mt-4 text-[13px] leading-relaxed text-slate-400 sm:text-sm">
            구매대행·위탁판매 셀러가 매주 반복하는 세 가지 작업을 단계별로 풀었습니다. 각 글은
            바로 따라 할 수 있는 절차, 자주 막히는 지점의 대응표, 마지막 체크리스트로
            구성했습니다. 읽고 끝내지 말고, SellerPass 워크스페이스를 옆에 두고 함께 쓰세요.
          </p>
        </header>

        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {GUIDES.map((guide) => (
            <li key={guide.slug}>
              <article className="panel relative flex h-full flex-col p-5 transition hover:border-indigo-400/30 hover:bg-white/[0.04]">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10.5px] font-semibold text-slate-500">
                  <span className="text-indigo-300">0{guide.order}</span>
                  <span aria-hidden>·</span>
                  <span>{guide.topic}</span>
                  <span aria-hidden>·</span>
                  <span>{readingMinutes(guide)}분</span>
                </p>
                <h2 className="mt-2.5 text-[15px] font-black leading-snug text-slate-50">
                  <Link href={guidePath(guide)} className="after:absolute after:inset-0">
                    {guide.cardTitle}
                  </Link>
                </h2>
                <p className="mt-2 flex-1 text-[12px] leading-relaxed text-slate-400">
                  {guide.description}
                </p>
                <p className="mt-3 border-t border-white/5 pt-3 text-[11px] text-slate-500">
                  {guide.takeaway}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-[11.5px] font-bold text-indigo-200">
                  가이드 읽기 <span aria-hidden>→</span>
                </span>
              </article>
            </li>
          ))}
        </ul>

        <section className="mt-8 rounded-2xl border border-indigo-500/25 bg-gradient-to-br from-indigo-500/15 via-slate-900/40 to-emerald-500/10 p-6 sm:flex sm:items-center sm:justify-between sm:gap-6">
          <div>
            <h2 className="text-base font-black text-white sm:text-lg">
              가이드에서 본 작업, SellerPass에서 바로 하기
            </h2>
            <p className="mt-1.5 text-[12px] leading-relaxed text-slate-300">
              파일을 올리고 프리셋만 고르면 열 매핑·판매가 계산·상품명 정제가 한 번에 끝납니다.
              설치도 회원가입도 없습니다.
            </p>
          </div>
          <Link
            href="/"
            className="mt-4 inline-block shrink-0 rounded-xl bg-white px-5 py-3 text-[13px] font-bold text-slate-950 shadow-xl shadow-black/30 transition hover:bg-slate-100 sm:mt-0"
          >
            SellerPass 도구 열기
          </Link>
        </section>

        <p className="mt-6 text-[11px] leading-relaxed text-slate-500">
          가이드 내용은 스마트스토어 판매자센터 일괄등록 양식 안내와 쿠팡 노출상품명 정책을
          기준으로 2026년 12월에 정리했습니다. 정책이 바뀌면 등록 화면의 최신 안내를 먼저
          확인하세요.
        </p>
      </main>

      <SiteFooter />
    </div>
  );
}
