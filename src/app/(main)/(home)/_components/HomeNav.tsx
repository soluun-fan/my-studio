import Link from "next/link";
import AccountButton from "@/components/auth/AccountButton";
import BrandLogo from "@/components/layout/BrandLogo";
import LanguageSwitch from "@/components/i18n/LanguageSwitch";
import type { Dictionary, Locale } from "@/types/i18n";
import MobileMenu from "./MobileMenu";

type HomeNavProps = { text: Dictionary["home"]["nav"]; locale: Locale; signIn: string };

export default function HomeNav({ text, locale, signIn }: HomeNavProps) {
  const links = [
    { href: "#models", label: text.models },
    { href: "#contact", label: text.contact },
  ];

  return (
    <header className="absolute inset-x-0 top-0 z-30 uran light hero-card text-onyx">
      {/* Over the hero's grey at every width, so its words are black. A tailoring house header: the page links on the left, the name centred in spaced serif capitals, the account on the right. */}
      <div className="mx-auto grid h-16 max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center gap-3 border-b border-onyx/20 px-4 sm:px-8">
        <nav className="hidden items-center gap-1 text-[14px] font-medium lg:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="px-3 py-2 transition hover:underline hover:underline-offset-4">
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
          <span className="contents max-md:hidden">
            <LanguageSwitch locale={locale} />
          </span>
          <AccountButton label={signIn} className="flex h-8 items-center rounded-full border border-onyx/50 px-4 text-[13px] font-semibold text-onyx transition hover:bg-onyx hover:text-white" />
          <MobileMenu links={links} locale={locale} text={{ open: text.menu, close: text.menuClose, label: text.menu }} />
        </div>
      </div>
    </header>
  );
}
