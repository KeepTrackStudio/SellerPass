import type { Metadata } from "next";

import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";

const EFFECTIVE_DATE = "December 15, 2026";
const CONTACT_EMAIL = "oyc2902@gmail.com";
const NOTION_DOC_URL =
  "https://pepper-hyssop-169.notion.site/SellerPass-437baf2da3bc8111b7d9c401c4cb17a9";

export const metadata: Metadata = {
  title: "Privacy | SellerPass",
  description:
    "How SellerPass processes your supplier CSV or Excel inside the browser without storing it, what the AI title cleanup sends to Gemini, which anonymous statistics are collected and how Google AdSense cookies work.",
  alternates: {
    canonical: "/en/privacy",
    languages: { ko: "/privacy", en: "/en/privacy", "x-default": "/privacy" },
  },
  robots: { index: true, follow: true },
};

function Section({
  id,
  no,
  title,
  children,
}: {
  id: string;
  no: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="flex items-baseline gap-2 text-base font-black text-slate-100">
        <span className="text-[11px] font-black text-indigo-300">{no}</span>
        {title}
      </h2>
      <div className="mt-2 space-y-2 text-[12.5px] leading-relaxed text-slate-400">{children}</div>
    </section>
  );
}

export default function PrivacyPageEn() {
  return (
    <div className="relative isolate overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -top-40 -z-10 h-[30rem] bg-[radial-gradient(60%_60%_at_50%_0%,rgba(99,102,241,0.28),transparent_70%)]"
      />

      <SiteHeader locale="en" />

      <main className="mx-auto max-w-3xl px-4 py-12">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-indigo-300">
          SellerPass Privacy
        </p>
        <h1 className="mt-2 text-2xl font-black tracking-tight text-white sm:text-3xl">Privacy policy</h1>
        <p className="mt-2 text-xs text-slate-500">Effective {EFFECTIVE_DATE}</p>

        <div className="mt-8 space-y-7">
          <Section id="file" no="01" title="How uploaded files are handled">
            <p>
              SellerPass reads your CSV, XLSX or XLS file in your browser and does the parsing, column
              mapping, cleanup, price calculation and .xlsx generation there.{" "}
              <strong className="text-slate-200">
                The file and its contents are never sent to or stored on the operator&apos;s server.
              </strong>{" "}
              Reloading or closing the tab removes it from browser memory.
            </p>
            <p>
              Files you download with the download button are saved on your own device, and where you
              keep them is your choice.
            </p>
          </Section>

          <Section id="ai" no="02" title="What the AI title cleanup sends">
            <p>
              When you run the AI cleanup, only the product titles and variant text of the rows being
              cleaned are sent to the Google Gemini API to be rewritten; the file itself is not sent.
              If no API key is configured, the built-in rule engine runs in the browser and no data
              leaves your device at all.
            </p>
            <p>
              Text sent to Gemini is processed under{" "}
              <a
                className="font-semibold text-slate-300 underline decoration-slate-600 underline-offset-2"
                href="https://ai.google.dev/gemini-api/terms"
                target="_blank"
                rel="noopener noreferrer"
              >
                Google&apos;s API terms
              </a>
              . Do not run the AI cleanup on titles you are not allowed to share with that provider.
            </p>
          </Section>

          <Section id="analytics" no="03" title="Traffic statistics (Vercel Web Analytics)">
            <p>
              The service uses Vercel Web Analytics to count page views. It records aggregated,
              non-identifying information such as the page visited, referrer, device type, browser and
              an approximate region. It is used to see which screens are useful and is not used to
              identify individuals.
            </p>
          </Section>

          <Section id="adsense" no="04" title="Advertising (Google AdSense) and cookies">
            <p>
              The service may show Google AdSense advertising. Google and its partners may use cookies
              to serve ads based on previous visits to this and other websites. You can turn off
              personalised advertising in{" "}
              <a
                className="font-semibold text-slate-300 underline decoration-slate-600 underline-offset-2"
                href="https://adssettings.google.com"
                target="_blank"
                rel="noopener noreferrer"
              >
                Google ad settings
              </a>
              , and read how Google uses data in{" "}
              <a
                className="font-semibold text-slate-300 underline decoration-slate-600 underline-offset-2"
                href="https://policies.google.com/technologies/ads"
                target="_blank"
                rel="noopener noreferrer"
              >
                Google&apos;s advertising policies
              </a>
              . Blocking cookies in your browser also works, though parts of the page may look
              different.
            </p>
          </Section>

          <Section id="collect" no="05" title="Information the operator collects">
            <p>
              There is no sign-up, login or payment, and the operator does not ask for your name,
              phone number or national ID. If you send an email, the operator receives your address
              and the content of the message and keeps them only to answer you.
            </p>
          </Section>

          <Section id="rights" no="06" title="Your rights">
            <p>
              You can ask the operator to show or delete the email you sent and the reply, and to
              correct anything inaccurate. Write to {CONTACT_EMAIL} and the request is handled within a
              reasonable period.
            </p>
          </Section>

          <Section id="children" no="07" title="Children">
            <p>
              The service is a business tool for sellers and is not directed at children under 14. The
              operator does not knowingly collect personal information from them.
            </p>
          </Section>

          <Section id="change" no="08" title="Changes and contact">
            <p>
              If this policy changes, the new version is published on this page with a new effective
              date. Earlier versions are kept in the product document{" "}
              <a
                className="font-semibold text-slate-300 underline decoration-slate-600 underline-offset-2"
                href={NOTION_DOC_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Notion doc
              </a>
              .
            </p>
            <p>
              Contact: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> · KeepTrackStudio ·
              SellerPass MVP v1
            </p>
          </Section>
        </div>
      </main>

      <SiteFooter locale="en" />
    </div>
  );
}
