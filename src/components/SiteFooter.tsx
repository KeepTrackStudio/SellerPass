import Link from "next/link";

const NOTION_DOC_URL =
  "https://pepper-hyssop-169.notion.site/SellerPass-437baf2da3bc8111b7d9c401c4cb17a9";

export default function SiteFooter() {
  return (
    <footer className="border-t border-white/5 py-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 text-[11px] text-slate-500 sm:flex-row sm:items-center sm:justify-between">
        <p>
          <a
            href="https://keeptrackstudio.github.io/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-slate-400 underline decoration-slate-600 underline-offset-2 transition hover:text-slate-100 hover:decoration-slate-300"
          >
            KeepTrackStudio 소개 <span aria-hidden>↗</span>
            <span className="sr-only">(새 창)</span>
          </a>{" "}
          · © 2026 KeepTrackStudio · SellerPass MVP v1
        </p>
        <nav
          aria-label="정책 문서"
          className="flex flex-wrap items-center gap-4 font-semibold text-slate-400"
        >
          <Link
            href="/guide"
            className="underline decoration-slate-600 underline-offset-2 transition hover:text-slate-100 hover:decoration-slate-300"
          >
            셀러 가이드
          </Link>
          <Link
            href="/privacy"
            className="underline decoration-slate-600 underline-offset-2 transition hover:text-slate-100 hover:decoration-slate-300"
          >
            개인정보처리방침
          </Link>
          <Link
            href="/terms"
            className="underline decoration-slate-600 underline-offset-2 transition hover:text-slate-100 hover:decoration-slate-300"
          >
            이용약관
          </Link>
          <a
            href="mailto:oyc2902@gmail.com"
            className="underline decoration-slate-600 underline-offset-2 transition hover:text-slate-100 hover:decoration-slate-300"
          >
            문의
          </a>
          <a
            href={NOTION_DOC_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-slate-600 underline-offset-2 transition hover:text-slate-100 hover:decoration-slate-300"
          >
            노션 공식 문서 <span aria-hidden>↗</span>
            <span className="sr-only">(새 창)</span>
          </a>
        </nav>
        <p className="text-slate-500">
          SellerPass는 파일을 서버에 저장하지 않습니다.
        </p>
      </div>
    </footer>
  );
}
