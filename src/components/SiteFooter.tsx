import Link from "next/link";

import { copy } from "@/lib/copy";
import { localeHref, type Locale } from "@/lib/i18n";

const NOTION_DOC_URL =
  "https://pepper-hyssop-169.notion.site/SellerPass-437baf2da3bc8111b7d9c401c4cb17a9";

export default function SiteFooter({ locale = "ko" }: { locale?: Locale }) {
  const t = copy(locale).footer;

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
        <p className="text-slate-500">{t.noStore}</p>
      </div>
    </footer>
  );
}
