import type { Metadata, Viewport } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const display = Archivo({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-display",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetmono",
  display: "swap",
});

const SITE = "https://terranuclea.github.io/portfolio-dimas-v2/";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "Dimas Syailendra Azis — Geophysical Engineering",
  description:
    "Geophysical engineering student at UPN Veteran Yogyakarta. Geoscience R&D, geospatial technology, AI and embedded systems — energy exploration and geothermal.",
  keywords: [
    "Dimas Syailendra Azis",
    "geophysical engineering",
    "geoscience",
    "geothermal",
    "energy exploration",
    "geospatial",
    "AI agents",
    "UPN Veteran Yogyakarta",
  ],
  authors: [{ name: "Dimas Syailendra Azis" }],
  alternates: { canonical: SITE },
  openGraph: {
    type: "profile",
    title: "Dimas Syailendra Azis — Geophysical Engineering",
    description:
      "Geoscience R&D, geospatial technology, AI and embedded systems. Energy exploration and geothermal.",
    url: SITE,
    siteName: "Dimas Syailendra Azis",
    locale: "en_GB",
  },
  twitter: {
    card: "summary_large_image",
    title: "Dimas Syailendra Azis — Geophysical Engineering",
    description:
      "Geoscience R&D, geospatial technology, AI and embedded systems. Energy exploration and geothermal.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#3d1c4f",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
