import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import GuideBody from "@/components/GuideBody";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { guideBlocks, guideToc, readingMinutes } from "@/lib/guide-content";
import { getGuide, guidePath, GUIDES, relatedGuides } from "@/lib/guides";
import { SITE_NAME, SITE_PUBLISHER, SITE_PUBLISHER_URL, SITE_URL } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return {};

  const url = `${SITE_URL}${guidePath(guide)}`;
  return {
    title: guide.metaTitle,
    description: guide.description,
    keywords: guide.keywords,
    alternates: { canonical: guidePath(guide) },
    openGraph: {
      type: "article",
      locale: "ko_KR",
      url,
      siteName: SITE_NAME,
      title: guide.metaTitle,
      description: guide.description,
      publishedTime: guide.publishedAt,
      modifiedTime: guide.updatedAt,
      authors: [SITE_PUBLISHER_URL],
    },
    twitter: {
      card: "summary",
      title: guide.metaTitle,
      description: guide.description,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    },
  };
}

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  const blocks = guideBlocks(guide);
  const toc = guideToc(guide);
  const minutes = readingMinutes(guide);
  const others = relatedGuides(guide);
  const url = `${SITE_URL}${guidePath(guide)}`;

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.h1,
    description: guide.description,
    inLanguage: "ko",
    datePublished: guide.publishedAt,
    dateModified: guide.updatedAt,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    url,
    keywords: guide.keywords.join(", "),
    articleSection: guide.topic,
    author: {
      "@type": "Organization",
      name: SITE_PUBLISHER,
      url: SITE_PUBLISHER_URL,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_PUBLISHER,
      url: SITE_PUBLISHER_URL,
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "홈", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "가이드", item: `${SITE_URL}/guide` },
      { "@type": "ListItem", position: 3, name: guide.h1, item: url },
    ],
  };

  return (
    <div className="relative isolate overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -top-40 -z-10 h-[30rem] bg-[radial-gradient(60%_60%_at_50%_0%,rgba(99,102,241,0.22),transparent_70%)]"
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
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
          <Link href="/guide" className="transition hover:text-slate-300">
            가이드
          </Link>
          <span aria-hidden className="mx-2">
            /
          </span>
          <span className="text-slate-300">{guide.topic}</span>
        </nav>

        <div className="mt-5 grid gap-10 lg:grid-cols-[minmax(0,1fr)_15rem]">
          <article className="min-w-0">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-semibold text-indigo-300">
              <span>{guide.topic}</span>
              <span aria-hidden className="text-slate-600">
                ·
              </span>
              <span className="text-slate-500">읽는 시간 약 {minutes}분</span>
            </p>
            <h1 className="mt-3 text-[1.55rem] font-black leading-[1.28] tracking-tight text-white sm:text-[2rem]">
              {guide.h1}
            </h1>
            <p className="mt-4 border-l-2 border-indigo-400/40 pl-3.5 text-[13px] leading-relaxed text-slate-300 sm:text-[13.5px]">
              {guide.description}
            </p>
            <p className="mt-3 text-[11px] text-slate-500">
              <time dateTime={guide.publishedAt}>{guide.publishedAt.replace(/-/g, ".")}</time> 정리 ·
              SellerPass 운영팀
            </p>

            <div className="mt-6 border-t border-white/5 pt-2">
              <GuideBody blocks={blocks} />
            </div>

            <section className="mt-12 rounded-2xl border border-indigo-500/25 bg-gradient-to-br from-indigo-500/15 via-slate-900/40 to-emerald-500/10 p-6 text-center">
              <h2 className="text-base font-black text-white sm:text-lg">
                이 글의 작업, SellerPass에서 한 번에
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-[12px] leading-relaxed text-slate-300">
                파일을 올리고 프리셋만 고르면 열 매핑, 마진 반영 판매가, 상품명 정제까지 한
                화면에서 끝납니다. 설치와 회원가입이 없습니다.
              </p>
              <Link
                href="/"
                className="mt-4 inline-block rounded-xl bg-white px-5 py-3 text-[13px] font-bold text-slate-950 shadow-xl shadow-black/30 transition hover:bg-slate-100"
              >
                SellerPass 도구 열기 <span aria-hidden>→</span>
              </Link>
            </section>

            <section className="mt-10">
              <h2 className="text-sm font-black text-slate-100">이어서 읽을 가이드</h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {others.map((other) => (
                  <li key={other.slug}>
                    <Link
                      href={guidePath(other)}
                      className="panel block h-full p-4 transition hover:border-indigo-400/30 hover:bg-white/[0.04]"
                    >
                      <span className="text-[10.5px] font-semibold text-indigo-300">
                        {other.topic}
                      </span>
                      <span className="mt-1 block text-[12.5px] font-bold leading-snug text-slate-100">
                        {other.cardTitle}
                      </span>
                      <span className="mt-1.5 block text-[11px] leading-relaxed text-slate-500">
                        {other.takeaway}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href="/guide"
                className="mt-4 inline-flex items-center gap-1 text-[11.5px] font-bold text-slate-400 transition hover:text-slate-100"
              >
                가이드 전체 보기 <span aria-hidden>→</span>
              </Link>
            </section>
          </article>

          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-4">
              <nav aria-label="목차" className="panel p-4">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-500">
                  목차
                </p>
                <ol className="mt-2.5 space-y-1.5 text-[11.5px] leading-relaxed text-slate-400">
                  {toc.map((item, index) => (
                    <li key={item.id} className="flex gap-1.5">
                      <span className="text-indigo-400/70">{index + 1}.</span>
                      <a href={`#${item.id}`} className="transition hover:text-slate-100">
                        {item.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
              <div className="panel p-4">
                <p className="text-[11px] font-bold text-slate-200">바로 변환해 보기</p>
                <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
                  샘플 10건으로 먼저 확인하고, 같은 설정으로 전체 파일을 돌리세요.
                </p>
                <Link
                  href="/"
                  className="mt-3 inline-block rounded-lg bg-indigo-500 px-3 py-2 text-[11.5px] font-bold text-white transition hover:bg-indigo-400"
                >
                  SellerPass 열기
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
