"use client";

import Link from "next/link";
import { useEffect } from "react";
import BrandLogo from "@/components/layout/BrandLogo";
import { accountText as enText } from "@/lib/i18n/en/accountText";
import { accountText as mnText } from "@/lib/i18n/mn/accountText";
import { usePageLocale } from "@/lib/i18n/usePageLocale";

type ErrorScreenProps = { error: Error & { digest?: string }; reset: () => void };

/**
 * What a visitor sees when a page fails to render: said plainly in their language (never the raw error), with a retry and
 * the way home. The error itself goes to the console, and in production Next adds the `digest` that matches the server log.
 */
export default function ErrorScreen({ error, reset }: ErrorScreenProps) {
  const t = usePageLocale() === "en" ? enText : mnText;
  useEffect(() => console.error("Page failed", error.digest ?? "", error), [error]);
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-5 bg-black px-6 text-center text-white">
      <BrandLogo className="size-12" />
      <h1 className="text-[28px] font-semibold tracking-tight">{t.errorTitle}</h1>
      <p className="max-w-md text-[15px] text-white/70">{t.errorText}</p>
      <div className="flex gap-3">
        <button type="button" onClick={reset} className="flex h-11 items-center rounded-full bg-ivory px-6 text-[14px] font-semibold text-ink-black transition hover:bg-white">
          {t.errorRetry}
        </button>
        <Link href="/" className="flex h-11 items-center rounded-full border border-white/30 px-6 text-[14px] font-semibold transition hover:bg-white/10">
          {t.notFoundHome}
        </Link>
      </div>
    </main>
  );
}
