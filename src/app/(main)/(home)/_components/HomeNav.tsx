import Link from "next/link";
import AccountButton from "@/components/auth/AccountButton";
import BrandLogo from "@/components/layout/BrandLogo";
import LanguageSwitch from "@/components/i18n/LanguageSwitch";
import type { Dictionary, Locale } from "@/types/i18n";
import MobileMenu from "./MobileMenu";

type HomeNavProps = { text: Dictionary["home"]["nav"]; locale: Locale; signIn: string };

export default function HomeNav({ text, locale, signIn }: HomeNavProps) {
  const links = [
    { href: "#showcase", label: text.showcase },
    { href: "#how", label: text.how },
    { href: "#models", label: text.models },
  ];

  return (
    <header className="absolute inset-x-0 top-0 z-30 uran light text-ivory">
      {/* Over the hero's black at every width (phones too, since the headline and photo card come first there), so its words are ivory;
          the menu's ivory panel keeps the light tokens, the language switch takes the dark ones. A tailoring house header: the page links on the left, the name centred in spaced serif capitals, the account on the right. */}
      <div className="mx-auto grid h-16 max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center gap-3 border-b border-ivory/15 px-4 sm:px-8">
        <nav className="hidden items-center gap-1 text-[11px] font-medium tracking-[0.22em] text-ink-black/75 uppercase lg:flex lg:text-ivory/80">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="px-3 py-2 transition hover:text-burgundy lg:hover:text-taupe">
              {link.label}
            </Link>
          ))}
        </nav>
        <Link href="/" className="col-start-2 flex items-center gap-2.5 max-md:min-h-11 max-lg:col-start-1 max-lg:justify-self-start">
          <BrandLogo className="size-7" />
          <span className="font-serif text-[22px] font-medium tracking-[0.32em] uppercase">Uran</span>
        </Link>
        <div className="col-start-3 flex items-center justify-end gap-2">
          {/* Phones: the language moves into the menu, and the hero carries the call to action. */}
          <span className="uran contents max-md:hidden">
            <LanguageSwitch locale={locale} />
          </span>
          <AccountButton label={signIn} />
          <MobileMenu links={links} locale={locale} text={{ open: text.menu, close: text.menuClose, label: text.menu }} />
        </div>
      </div>
    </header>
  );
}
