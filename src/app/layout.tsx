import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { getLocale } from "@/lib/i18n/getLocale";
import "./globals.css";

// Inter: a compact UI sans with Latin and Cyrillic (incl. Mongolian Ө, Ү in cyrillic-ext); tabular figures for numbers.
const inter = Inter({ subsets: ["latin", "cyrillic", "cyrillic-ext"], variable: "--font-inter" });

// Link previews need the public address: Vercel sets VERCEL_PROJECT_PRODUCTION_URL (no scheme); elsewhere SITE_URL, else local.
const siteHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl = process.env.SITE_URL ?? (siteHost ? `https://${siteHost}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Uran",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  return (
    <html lang={locale} className={inter.variable}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
