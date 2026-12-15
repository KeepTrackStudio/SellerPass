import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import Workspace from "@/components/Workspace";
import { SITE_NAME, SITE_PUBLISHER, SITE_PUBLISHER_URL, SITE_URL } from "@/lib/site";

const PAINS = [
  {
    icon: "📑",
    title: "Every marketplace wants a different sheet",
    body: "Copying columns by hand and renaming them per importer eats the half a day you meant to spend on sourcing.",
  },
  {
    icon: "🚫",
    title: "Titles that get suppressed",
    body: "Supplier titles arrive with sales claims, emoji and keyword stuffing. Upload them as-is and the listing is rejected or ranked down.",
  },
  {
    icon: "💸",
    title: "Prices decided by feel",
    body: "FX, marketplace fees and international shipping done in your head leaves you guessing whether a product actually makes money.",
  },
];

const STEPS = [
  {
    title: "Drop the supplier sheet",
    body: "CSV, XLSX or XLS straight from the supplier download. Ten sample rows are included if you want to look first.",
  },
  {
    title: "Check the mapping",
    body: "English, Korean and Chinese headers are read automatically to find title, cost, variant and image columns. Change any column with a dropdown.",
  },
  {
    title: "Set FX and margin",
    body: "Pick the cost currency and the currency you sell in, then set your target margin, marketplace fee, shipping and rounding.",
  },
  {
    title: "Clean the titles",
    body: "Banned phrases, symbols, double spaces and over-length titles are fixed with a badge per row. Add a Gemini key for model-based cleanup.",
  },
  {
    title: "Download the .xlsx",
    body: "You get the upload sheet in the column order your marketplace expects, plus a cleanup report and a settings sheet.",
  },
];

const FORMATS = [
  {
    name: "Amazon flat file style",
    body: "Title, standard price, quantity, main image, product URL, brand, category, origin, seller SKU and variation.",
  },
  {
    name: "Shopify product CSV style",
    body: "Title, variant price, inventory, image source, product URL, vendor, category, SKU and option value.",
  },
  {
    name: "Universal sourcing sheet",
    body: "Price, cost, estimated margin and margin percent on one row, so the same sheet works for sourcing review.",
  },
];

const FAQ = [
  {
    q: "Does it scrape products from supplier pages?",
    a: "No. Version 1 converts files you already downloaded. URL-based collection is on the roadmap; for now you can upload the export from any collector or wholesaler portal.",
  },
  {
    q: "Are my files uploaded to a server?",
    a: "No. Parsing, cleanup, pricing and the .xlsx build all run inside your browser. Only product titles and variants are sent to the Gemini API, and only when you press the AI cleanup button.",
  },
  {
    q: "Can I upload the result straight to Amazon or Shopify?",
    a: "This tool puts the product fields in the column order the importer expects. A real marketplace upload also needs category IDs, item type keywords and compliance attributes, so check the required columns against your account's template once before uploading.",
  },
  {
    q: "Which currencies are supported?",
    a: "Cost currency is detected per row (CNY, USD, JPY, EUR, KRW) and you pick the selling currency. The FX rate is a default you can edit, so you can use your own bank rate.",
  },
  {
    q: "What happens without a Gemini key?",
    a: "The built-in rule engine does the cleanup: it removes sales claims, emoji, symbols and repeated words, and enforces the title length. With a key the same button uses Gemini.",
  },
];

export default function EnHome() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: "en",
    mainEntity: FAQ.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  const appJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: SITE_NAME,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    url: `${SITE_URL}/en`,
    inLanguage: "en",
    description:
      "Convert supplier CSV or Excel sheets into marketplace upload files with column mapping, title cleanup, FX and margin pricing, and .xlsx export.",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    publisher: { "@type": "Organization", name: SITE_PUBLISHER, url: SITE_PUBLISHER_URL },
  };

  return (
    <div className="relative isolate overflow-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(appJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -top-40 -z-10 h-[32rem] bg-[radial-gradient(60%_60%_at_50%_0%,rgba(99,102,241,0.35),transparent_70%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-[28rem] -z-10 h-[26rem] bg-[radial-gradient(50%_50%_at_80%_0%,rgba(16,185,129,0.16),transparent_70%)]"
      />

      <SiteHeader locale="en" />

      <main id="top" className="mx-auto max-w-6xl px-4">
        <section className="py-12 sm:py-16">
          <a
            href="https://keeptrackstudio.github.io/"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold text-slate-300 transition hover:border-white/20 hover:bg-white/10 hover:text-slate-100"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            From KeepTrackStudio · built for sellers who source overseas
            <span
              aria-hidden
              className="text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-slate-200"
            >
              ↗
            </span>
            <span className="sr-only">About KeepTrackStudio (opens in a new tab)</span>
          </a>
          <h1 className="mt-4 max-w-3xl text-3xl font-black leading-[1.15] tracking-tight text-white sm:text-5xl">
            Supplier sheets in.
            <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-indigo-300 via-sky-300 to-emerald-300 bg-clip-text text-transparent">
              Marketplace upload files
            </span>{" "}
            out.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
            Drop the CSV or Excel you downloaded from a wholesaler, 1688 or Alibaba. SellerPass
            maps the columns, strips the banned words from titles, prices every row with an FX and
            margin calculator, and hands you an{" "}
            <strong className="text-slate-200">.xlsx</strong> in the column order your marketplace
            importer expects.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <a
              href="#workspace"
              className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-950 shadow-xl shadow-black/30 transition hover:bg-slate-100"
            >
              Try it with sample data
            </a>
            <a
              href="#how"
              className="rounded-xl border border-white/15 px-5 py-3 text-sm font-bold text-slate-200 transition hover:bg-white/5"
            >
              How it works
            </a>
          </div>
          <dl className="mt-8 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ["3", "upload formats"],
              ["7", "cleanup checks"],
              ["0", "files stored on a server"],
              ["1", "real .xlsx file"],
            ].map(([value, label]) => (
              <div key={label} className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
                <dt className="text-lg font-black text-slate-100">{value}</dt>
                <dd className="text-[11px] text-slate-400">{label}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="why" className="scroll-mt-20 pb-4">
          <h2 className="text-lg font-black text-slate-100">Three things that eat a seller&apos;s week</h2>
          <p className="mt-1 text-xs text-slate-500">
            Built from the same recurring complaints sellers post in supplier and dropshipping
            communities.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {PAINS.map((pain) => (
              <div key={pain.title} className="panel p-4">
                <span className="text-xl" aria-hidden>
                  {pain.icon}
                </span>
                <h3 className="mt-2 text-sm font-bold text-slate-100">{pain.title}</h3>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{pain.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="workspace" className="scroll-mt-20 py-8">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-lg font-black text-slate-100">Converter</h2>
              <p className="mt-1 text-xs text-slate-500">
                1 file → 2 sheet &amp; margin → 3 mapping → 4 title cleanup → 5 preview &amp; download
              </p>
            </div>
            <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-300 ring-1 ring-emerald-500/25">
              No install, no account
            </span>
          </div>
          <Workspace locale="en" />
        </section>

        <section id="how" className="scroll-mt-20 py-8">
          <h2 className="text-lg font-black text-slate-100">How it works</h2>
          <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {STEPS.map((step, index) => (
              <li key={step.title} className="panel p-4">
                <span className="text-[11px] font-black text-indigo-300">0{index + 1}</span>
                <h3 className="mt-1 text-sm font-bold text-slate-100">{step.title}</h3>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="formats" className="scroll-mt-20 py-8">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-lg font-black text-slate-100">Upload formats you get</h2>
              <p className="mt-1 text-xs text-slate-500">
                Pick one, or use the universal sheet when you sell on more than one marketplace.
              </p>
            </div>
          </div>
          <ul className="grid gap-3 sm:grid-cols-3">
            {FORMATS.map((format) => (
              <li key={format.name} className="panel p-4">
                <h3 className="text-[12.5px] font-bold text-slate-100">{format.name}</h3>
                <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">{format.body}</p>
              </li>
            ))}
          </ul>
          <p className="mt-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-[11px] leading-relaxed text-slate-400">
            Every row is priced as{" "}
            <strong className="text-slate-200">price = (cost + shipping) ÷ (1 − fee − margin)</strong>,
            so the target margin survives the marketplace fee. Cost currency is detected per row and
            converted at the FX rate you set.
          </p>
        </section>

        <section id="faq" className="scroll-mt-20 py-8">
          <h2 className="text-lg font-black text-slate-100">Frequently asked</h2>
          <div className="mt-4 space-y-2">
            {FAQ.map((item) => (
              <details
                key={item.q}
                className="group rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3"
              >
                <summary className="cursor-pointer list-none text-sm font-semibold text-slate-100 marker:hidden">
                  <span className="mr-2 text-indigo-300">Q.</span>
                  {item.q}
                </summary>
                <p className="mt-2 pl-6 text-[11px] leading-relaxed text-slate-400">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="my-8 rounded-2xl border border-indigo-500/25 bg-gradient-to-br from-indigo-500/15 via-slate-900/40 to-emerald-500/10 p-6 text-center">
          <h2 className="text-lg font-black text-white">
            Stop rebuilding the sheet for every marketplace
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-xs leading-relaxed text-slate-300">
            Drop the file, pick a format, set the margin. Next up: fetching products from a URL and
            pushing listings straight to the marketplace.
          </p>
          <a
            href="#workspace"
            className="mt-4 inline-block rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-950 shadow-xl shadow-black/30 transition hover:bg-slate-100"
          >
            Convert a sheet now
          </a>
        </section>
      </main>

      <SiteFooter locale="en" />
    </div>
  );
}
