import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import "../globals.css";

// AdSense 승인 후 Vercel 환경변수 NEXT_PUBLIC_ADSENSE_CLIENT 에
// "ca-pub-0000000000000000" 형태의 클라이언트 ID를 넣으면 광고 스크립트가 로드됩니다.
// 값이 없으면 스크립트를 전혀 불러오지 않아, 승인 전 페이지에는 영향이 없습니다.
const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim();

export const metadata: Metadata = {
  metadataBase: new URL("https://seller-pass.vercel.app"),
  title: "SellerPass | 해외몰 상품을 국내 마켓 엑셀로 3분 변환",
  description:
    "타오바오·알리·아마존 상품 CSV/엑셀을 올리면 컬럼 자동 매핑, 상품명·금지어 정제, 마진 반영 판매가 계산, 스마트스토어·쿠팡 업로드용 .xlsx 다운로드까지 한 번에 처리합니다.",
  keywords: [
    "구매대행",
    "위탁판매",
    "스마트스토어 엑셀",
    "쿠팡 윙 양식",
    "상품명 번역",
    "마진 계산기",
    "SellerPass",
  ],
  alternates: {
    canonical: "/",
    languages: { ko: "/", en: "/en", "x-default": "/" },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  openGraph: {
    title: "SellerPass — 해외몰 상품 → 국내 마켓 엑셀 변환",
    description:
      "해외몰 상품 데이터를 스마트스토어·쿠팡 등록 양식으로. 컬럼 자동 매핑 · 상품명 정제 · 마진 반영 판매가 · 실제 xlsx 다운로드.",
    type: "website",
    locale: "ko_KR",
    alternateLocale: ["en_US"],
  },
};

export const viewport: Viewport = {
  themeColor: "#060912",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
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
