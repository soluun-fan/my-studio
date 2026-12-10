import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { getLocale } from "@/lib/i18n/getLocale";
import "./globals.css";

// Inter: a compact UI sans with Latin and Cyrillic (incl. Mongolian Ө, Ү in cyrillic-ext); tabular figures for numbers.
const inter = Inter({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Uran",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  return (
    <html lang={locale} className={inter.variable}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
