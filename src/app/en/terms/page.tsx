import type { Metadata } from "next";

import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";

const EFFECTIVE_DATE = "December 15, 2026";
const CONTACT_EMAIL = "oyc2902@gmail.com";

export const metadata: Metadata = {
  title: "Terms | SellerPass",
  description:
    "Terms of use for SellerPass: what the converter does, that the generated sheet still needs checking against the marketplace template, your responsibilities, pricing and advertising, and the limits of liability.",
  alternates: {
    canonical: "/en/terms",
    languages: { ko: "/terms", en: "/en/terms", "x-default": "/terms" },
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

export default function TermsPageEn() {
  return (
    <div className="relative isolate overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -top-40 -z-10 h-[30rem] bg-[radial-gradient(60%_60%_at_50%_0%,rgba(99,102,241,0.28),transparent_70%)]"
      />

      <SiteHeader locale="en" />

      <main className="mx-auto max-w-3xl px-4 py-12">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-indigo-300">
          SellerPass Terms
        </p>
        <h1 className="mt-2 text-2xl font-black tracking-tight text-white sm:text-3xl">Terms of use</h1>
        <p className="mt-2 text-xs text-slate-500">Effective {EFFECTIVE_DATE}</p>

        <div className="mt-8 space-y-7">
          <Section id="purpose" no="01" title="Purpose and scope">
            <p>
              These terms govern the use of SellerPass (the service), provided by KeepTrackStudio (the
              operator). By using the service you accept them.
            </p>
          </Section>

          <Section id="service" no="02" title="What the service does">
            <p>
              SellerPass converts a supplier product file (CSV, XLSX or XLS) into a marketplace upload
              sheet: it maps the columns, cleans product titles, calculates prices with an FX and margin
              model and produces a downloadable .xlsx file with a cleanup report.
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>No installation, account or payment is required.</li>
              <li>Files are processed in your browser and are not stored on a server.</li>
              <li>The operator may change or add formats and features.</li>
            </ul>
          </Section>

          <Section id="limits" no="03" title="What the output does and does not do">
            <p>
              The downloaded sheet arranges product data in the column order a marketplace importer
              expects. A real bulk upload also needs category codes, item type keywords, compliance and
              safety attributes and other required fields that depend on the marketplace and your
              account.
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                Check the generated file against the template version your seller portal provides
                before uploading.
              </li>
              <li>
                Prices are an arithmetic model: real fees, taxes, duties and shipping costs vary by
                marketplace and country.
              </li>
              <li>
                Title cleanup follows general marketplace rules and does not guarantee that a listing is
                approved.
              </li>
            </ul>
          </Section>

          <Section id="duty" no="04" title="Your responsibilities">
            <ul className="list-disc space-y-1 pl-5">
              <li>Upload only data you are entitled to use, and respect supplier and brand rights.</li>
              <li>Do not use the service for unlawful purposes or to infringe the rights of others.</li>
              <li>
                Do not copy or redistribute the service screens, or access it through excessive
                automated requests.
              </li>
            </ul>
          </Section>

          <Section id="ip" no="05" title="Intellectual property">
            <p>
              The screens, text, code and logos of the service belong to the operator. The files you
              upload and the sheets you export belong to you.
            </p>
          </Section>

          <Section id="fee" no="06" title="Price and advertising">
            <p>
              The service is free at this stage. The service may show third-party advertising; the
              content and transactions of sites reached through an ad are the responsibility of that
              provider and are not endorsed by the operator.
            </p>
          </Section>

          <Section id="change" no="07" title="Changes and interruption">
            <p>
              The operator may change or discontinue all or part of the service. Free features may be
              adjusted without prior notice, with notice given on the service screen where possible.
            </p>
          </Section>

          <Section id="disclaimer" no="08" title="Disclaimer">
            <p>
              The service is provided &quot;as is&quot;. The operator is not liable for damage caused by
              events outside its control, such as natural disasters, network failures or your own device
              or browser environment, nor for losses arising from listings, prices or uploads made with
              the generated files.
            </p>
          </Section>

          <Section id="law" no="09" title="Governing law and disputes">
            <p>
              These terms are governed by the laws of the Republic of Korea. Disputes are resolved first
              by discussion between the parties; if that fails, the procedure set by the applicable law
              applies.
            </p>
          </Section>

          <Section id="contact" no="10" title="Contact">
            <p>
              Questions about the service: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            </p>
          </Section>
        </div>
      </main>

      <SiteFooter locale="en" />
    </div>
  );
}
