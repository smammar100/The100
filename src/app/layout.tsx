import type { Metadata } from "next";
import { EB_Garamond, DM_Mono } from "next/font/google";
import "./globals.css";

const ebGaramond = EB_Garamond({
  variable: "--font-eb-garamond",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const dmMono = DM_Mono({
  variable: "--font-dm-mono",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Syed Mohammad Ammar — Creative Portfolio",
  description:
    "Product Designer (internet decorator) based in Los Angeles. Portfolio of Syed Mohammad Ammar.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${ebGaramond.variable} ${dmMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Preload custom signature font used by opentype.js */}
        <link
          rel="preload"
          href="/LastoriaBoldRegular.otf"
          as="fetch"
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-full flex flex-col font-sans bg-black text-white">
        {children}
        {/* Apple iOS Liquid Glass SVG filter — referenced by .glass and LiquidGlass */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}
          aria-hidden="true"
        >
          <filter
            id="liquidGlassFilter"
            x="0%"
            y="0%"
            width="100%"
            height="100%"
            filterUnits="objectBoundingBox"
          >
            <feComponentTransfer in="SourceAlpha" result="alpha">
              <feFuncA type="identity" />
            </feComponentTransfer>
            <feGaussianBlur in="alpha" stdDeviation="50" result="blur" />
            <feDisplacementMap
              in="SourceGraphic"
              in2="blur"
              scale="50"
              xChannelSelector="A"
              yChannelSelector="A"
            />
          </filter>
        </svg>
      </body>
    </html>
  );
}
