import { ClerkProvider } from "@clerk/nextjs";
import { enUS, mnMN } from "@clerk/localizations";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { isClerkConfigured } from "@/lib/auth/isClerkConfigured";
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
  const page = (
    <html lang={locale} className={inter.variable}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
  // Optional accounts (Clerk, when its key is set), its windows in the site's language.
  return isClerkConfigured ? <ClerkProvider localization={locale === "mn" ? mnMN : enUS}>{page}</ClerkProvider> : page;
}
