import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { SITE } from "@/lib/site";

// 구글 서치콘솔·네이버 서치어드바이저 소유확인 값.
// 도메인별 값이므로 배포 환경변수(NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION / NEXT_PUBLIC_NAVER_SITE_VERIFICATION)를
// 우선 쓰고, 설정이 없으면 camping.gonggongmap.com 기준 기본값을 그대로 출력한다.
const GOOGLE_VERIFICATION = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() || "L9H3yyiSvBU74Wcs2WPfZPKk6NVMZ0nSxYdr_k-RsHE";
const NAVER_VERIFICATION = process.env.NEXT_PUBLIC_NAVER_SITE_VERIFICATION?.trim() || "9b9841ba46b6a93b230d5d9ed3ea57f8ed193ef0";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: SITE.title,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  keywords: [
    "캠핑장",
    "캠핑장 찾기",
    "전국 캠핑장",
    "오토캠핑장",
    "자동차야영장",
    "글램핑",
    "카라반",
    "반려동물 캠핑장",
    "차박",
    "캠핑장 예약",
    "캠핑장 지도",
    "야영장",
  ],
  authors: [{ name: SITE.name }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: SITE.name,
    title: SITE.title,
    description: SITE.description,
    url: SITE.url,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.title,
    description: SITE.description,
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  verification: {
    ...(GOOGLE_VERIFICATION ? { google: [GOOGLE_VERIFICATION] } : {}),
    ...(NAVER_VERIFICATION ? { other: { "naver-site-verification": [NAVER_VERIFICATION] } } : {}),
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      {/* 애드센스 소유확인·광고 스크립트는 크롤러가 실제 HTML <head>에서 읽어야 하므로
          next/script(afterInteractive) 대신 <head> 안의 일반 태그로 출력한다. */}
      <head>
        <meta name="google-adsense-account" content={SITE.adsenseId} />
        <script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${SITE.adsenseId}`}
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-screen antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-deep-900 focus:px-4 focus:py-2 focus:text-white"
        >
          본문 바로가기
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
