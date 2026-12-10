import Link from "next/link";
import LanguageSwitch from "@/components/i18n/LanguageSwitch";
import type { Dictionary, Locale } from "@/types/i18n";
import HomeMenu from "./HomeMenu";
import PrimaryAction from "./PrimaryAction";

type HomeNavProps = { text: Dictionary["home"]["nav"]; action: string; locale: Locale };

/** Landing navigation: wordmark, section links, language and one action. A gold tick marks the page's centre fold. */
export default function HomeNav({ text, action, locale }: HomeNavProps) {
  const links = [
    { href: "#features", label: text.features },
    { href: "#ai", label: text.ai },
    { href: "#measure", label: text.measure },
    { href: "#materials", label: text.materials },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur-sm">
      <span aria-hidden className="absolute -bottom-px left-1/2 h-2 w-px bg-gold" />
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-8">
        <Link href="/" className="font-display text-[28px] leading-none font-normal tracking-[0.01em] text-ink">
          Uran
        </Link>
        <nav aria-label={text.label} className="hidden lg:block">
          <ul className="flex items-center gap-6 text-[14px] text-ink-2">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition hover:text-ink">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <LanguageSwitch locale={locale} />
          <div className="hidden sm:block">
            <PrimaryAction label={action} tone="ink" size="sm" />
          </div>
          <HomeMenu links={links} action={action} text={text} />
        </div>
      </div>
    </header>
  );
}
