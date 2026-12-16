import Link from "next/link";

import { copy } from "@/lib/copy";
import { localeHref, type Locale } from "@/lib/i18n";

const NOTION_DOC_URL =
  "https://pepper-hyssop-169.notion.site/SellerPass-437baf2da3bc8111b7d9c401c4cb17a9";
const COFFEE_URL = "https://buymeacoffee.com/keeptrackstudio";

export default function SiteFooter({ locale = "ko" }: { locale?: Locale }) {
  const t = copy(locale).footer;

  return (
    <footer className="border-t border-white/5 py-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 text-[11px] text-slate-500">
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-300/30 bg-gradient-to-r from-amber-300/15 to-amber-500/5 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-extrabold text-amber-100">{t.coffeeTitle}</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">{t.coffeeBody}</p>
          </div>
          <a
            href={COFFEE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full bg-amber-300 px-5 py-2.5 text-sm font-extrabold text-amber-950 shadow-[0_6px_20px_rgba(252,211,77,0.25)] transition hover:bg-amber-200"
          >
            {t.coffee} <span aria-hidden>↗</span>
            <span className="sr-only">{t.coffeeSr}</span>
          </a>
        </div>
        <nav aria-label={t.otherToolsTitle} className="pb-2">
          <p className="text-xs font-bold text-slate-300">{t.otherToolsTitle}</p>
          <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {t.otherTools.map((tool) => (
              <li key={tool.href}>
                <a
                  href={tool.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block h-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-3 transition hover:border-white/20 hover:bg-white/10"
                >
                  <span className="flex items-center justify-between gap-2 text-xs font-bold text-slate-200 group-hover:text-white">
                    {tool.name}
                    <span
                      aria-hidden
                      className="text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-slate-200"
                    >
                      ↗
                    </span>
                  </span>
                  <span className="mt-1 block leading-relaxed text-slate-400">{tool.desc}</span>
                  <span className="sr-only">{t.studioSr}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex flex-col gap-3 border-t border-white/5 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p>
            <a
              href="https://keeptrackstudio.github.io/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-slate-400 underline decoration-slate-600 underline-offset-2 transition hover:text-slate-100 hover:decoration-slate-300"
            >
              {t.studio} <span aria-hidden>↗</span>
              <span className="sr-only">{t.studioSr}</span>
            </a>{" "}
            · {t.copyright}
          </p>
          <nav
            aria-label={t.policies}
            className="flex flex-wrap items-center gap-4 font-semibold text-slate-400"
          >
            {locale === "ko" ? (
              <Link
                href="/guide"
                className="underline decoration-slate-600 underline-offset-2 transition hover:text-slate-100 hover:decoration-slate-300"
              >
                {t.guides}
              </Link>
            ) : null}
            <Link
              href={localeHref(locale, "/privacy")}
              className="underline decoration-slate-600 underline-offset-2 transition hover:text-slate-100 hover:decoration-slate-300"
            >
              {t.privacy}
            </Link>
            <Link
              href={localeHref(locale, "/terms")}
              className="underline decoration-slate-600 underline-offset-2 transition hover:text-slate-100 hover:decoration-slate-300"
            >
              {t.terms}
            </Link>
            <a
              href="mailto:oyc2902@gmail.com"
              className="underline decoration-slate-600 underline-offset-2 transition hover:text-slate-100 hover:decoration-slate-300"
            >
              {t.contact}
            </a>
            <a
              href={NOTION_DOC_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-slate-600 underline-offset-2 transition hover:text-slate-100 hover:decoration-slate-300"
            >
              {t.notion} <span aria-hidden>↗</span>
              <span className="sr-only">{t.studioSr}</span>
            </a>
          </nav>
        </div>
        <div className="flex flex-col gap-3 border-t border-white/5 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-slate-500">{t.noStore}</p>
        </div>
      </div>
    </footer>
  );
}
