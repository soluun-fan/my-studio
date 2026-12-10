import Link from "next/link";
import LanguageSwitch from "@/components/i18n/LanguageSwitch";
import type { Locale } from "@/types/i18n";

type DeelHeaderProps = { locale: Locale; label: string };

/** Slim header for the generator: the wordmark back to the landing page, the page's name and the language switch. */
export default function DeelHeader({ locale, label }: DeelHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-8">
        <div className="flex items-baseline gap-4">
          <Link href="/" className="font-display text-[28px] leading-none text-ink">
            Uran
          </Link>
          <span className="hidden font-tech text-[11px] tracking-[0.12em] text-ink-3 uppercase sm:inline">{label}</span>
        </div>
        <LanguageSwitch locale={locale} />
      </div>
    </header>
  );
}
