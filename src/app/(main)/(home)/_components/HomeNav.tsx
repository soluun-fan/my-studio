import Link from "next/link";
import LanguageSwitch from "@/components/i18n/LanguageSwitch";
import type { Dictionary, Locale } from "@/types/i18n";

type HomeNavProps = { text: Dictionary["home"]["nav"]; locale: Locale };

/** Landing navigation: wordmark, section links, language and one action. A gold tick marks the page's centre fold. */
export default function HomeNav({ text, locale }: HomeNavProps) {
  const links = [
    { href: "#garment", label: text.garment },
    { href: "#measure", label: text.measure },
    { href: "#anatomy", label: text.anatomy },
    { href: "#library", label: text.library },
    { href: "/dress", label: text.dress },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur-sm">
      <span aria-hidden className="absolute -bottom-px left-1/2 h-2 w-px bg-gold" />
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-8">
        <Link href="/" className="font-display text-[28px] leading-none font-normal tracking-[0.01em] text-ink">
          Uran
        </Link>
        <nav aria-label={text.label} className="hidden lg:block">
          <ul className="flex items-center gap-7 text-[13.5px] text-ink-2">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition hover:text-ink">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-3">
          <LanguageSwitch locale={locale} />
          <Link
            href="/studio?garment=deel"
            className="hidden h-9 items-center rounded-full bg-ink px-4 text-[13px] font-medium text-paper transition hover:bg-accent sm:flex"
          >
            {text.start}
          </Link>
        </div>
      </div>
    </header>
  );
}
