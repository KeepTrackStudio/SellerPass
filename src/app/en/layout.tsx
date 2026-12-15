import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import "../globals.css";

const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim();

export const metadata: Metadata = {
  metadataBase: new URL("https://seller-pass.vercel.app"),
  title: "SellerPass | Turn supplier sheets into marketplace upload files",
  description:
    "Upload a supplier CSV or Excel sheet and get a marketplace-ready upload file: automatic column mapping, title and banned-word cleanup, an FX and margin calculator, and a real .xlsx download. Runs in your browser.",
  keywords: [
    "marketplace upload sheet",
    "product listing spreadsheet",
    "supplier CSV to xlsx",
    "banned words checker",
    "FX margin calculator",
    "dropshipping spreadsheet",
    "Amazon flat file",
    "Shopify product CSV",
    "SellerPass",
  ],
  alternates: {
    canonical: "/en",
    languages: { ko: "/", en: "/en", "x-default": "/" },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  openGraph: {
    title: "SellerPass — supplier sheet to marketplace upload file",
    description:
      "Supplier CSVs in, marketplace upload sheets out. Column mapping, title cleanup, FX and margin pricing, real .xlsx download. Nothing is uploaded to a server.",
    type: "website",
    locale: "en_US",
    alternateLocale: ["ko_KR"],
    url: "/en",
  },
};

export const viewport: Viewport = {
  themeColor: "#060912",
  width: "device-width",
  initialScale: 1,
};

export default function EnLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body className="min-h-screen bg-ink-950 antialiased">
        {children}
        <Analytics />
        {ADSENSE_CLIENT ? (
          <Script
            id="google-adsense"
            async
            strategy="afterInteractive"
            crossOrigin="anonymous"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
              ADSENSE_CLIENT
            )}`}
          />
        ) : null}
      </body>
    </html>
  );
}
