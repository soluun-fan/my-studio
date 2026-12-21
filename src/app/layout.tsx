import { ClerkProvider } from "@clerk/nextjs";
import { enUS } from "@clerk/localizations";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { SITE } from "@/config/site";
import { AUTH_PATHS } from "@/lib/auth/authPaths";
import { clerkAppearance } from "@/lib/auth/clerkAppearance";
import { clerkMongolian } from "@/lib/auth/clerkMongolian";
import { isClerkConfigured } from "@/lib/auth/isClerkConfigured";
import { getLocale } from "@/lib/i18n/getLocale";
import "./globals.css";
import "./clerk-loading.css";

// Inter: a compact UI sans with Latin and Cyrillic (incl. Mongolian Ө, Ү in cyrillic-ext); tabular figures for numbers.
const inter = Inter({ subsets: ["latin", "cyrillic", "cyrillic-ext"], variable: "--font-inter" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: "Uran",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const page = (
    <html lang={locale} className={inter.variable}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
  // Accounts (Clerk, when its key is set), its windows in the site's language; the studio needs one (see `proxy.ts`).
  if (!isClerkConfigured) return page;
  return (
    <ClerkProvider appearance={clerkAppearance} localization={locale === "mn" ? clerkMongolian : enUS} signInUrl={AUTH_PATHS.signIn} signUpUrl={AUTH_PATHS.signUp}>
      {page}
    </ClerkProvider>
  );
}
