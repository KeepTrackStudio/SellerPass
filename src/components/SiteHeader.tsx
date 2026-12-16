import Link from "next/link";

import { copy } from "@/lib/copy";
import { localeHref, type Locale } from "@/lib/i18n";

/** 홈과 가이드 페이지가 함께 쓰는 상단 내비게이션. 언어(locale)에 따라 문구와 경로가 바뀐다. */
export default function SiteHeader({ locale = "ko" }: { locale?: Locale }) {
  const t = copy(locale).header;
  const home = locale === "en" ? "/en" : "/";
  const nav = [
    { href: `${home}#why`, label: t.navWhy },
    { href: `${home}#workspace`, label: t.navWorkspace },
    { href: `${home}#how`, label: t.navHow },
    ...(locale === "ko" ? [{ href: "/guide", label: t.navGuides }] : []),
    { href: `${home}#faq`, label: t.navFaq },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-white/5 bg-slate-950/70 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link href={home} className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-indigo-400 to-emerald-400 text-sm font-black text-slate-950">
            S
          </span>
          <span className="text-sm font-black tracking-tight text-slate-50">SellerPass</span>
          <span className="hidden rounded-full bg-white/5 px-2 py-0.5 text-[10px] font-semibold text-slate-400 sm:inline">
            {t.badge}
          </span>
        </Link>
        <nav className="hidden items-center gap-5 text-xs font-semibold text-slate-400 sm:flex">
          {nav.map((item) => (
            <Link key={item.href} className="transition hover:text-slate-100" href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a
            href="https://buymeacoffee.com/keeptrackstudio"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-300 px-3 py-1.5 text-xs font-extrabold text-amber-950 shadow-[0_4px_14px_rgba(252,211,77,0.3)] transition hover:bg-amber-200"
          >
            {t.coffee}
            <span className="sr-only">{t.coffeeSr}</span>
          </a>
          <span
            className="inline-flex overflow-hidden rounded-lg border border-white/15 text-[11px] font-bold"
            role="group"
            aria-label={t.langTitle}
          >
            <Link
              href={localeHref("ko", "/")}
              hrefLang="ko"
              aria-current={locale === "ko" ? "true" : undefined}
              className={`px-2 py-1 transition ${
                locale === "ko"
                  ? "bg-white/15 text-white"
                  : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
              }`}
            >
              KO
            </Link>
            <Link
              href={localeHref("en", "/")}
              hrefLang="en"
              aria-current={locale === "en" ? "true" : undefined}
              className={`border-l border-white/15 px-2 py-1 transition ${
                locale === "en"
                  ? "bg-white/15 text-white"
                  : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
              }`}
            >
              EN
            </Link>
          </span>
          <Link
            href={`${home}#workspace`}
            className="rounded-lg bg-indigo-500 px-3 py-1.5 text-xs font-bold text-white shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-400"
          >
            {t.cta}
          </Link>
        </div>
      </div>
    </header>
  );
}
