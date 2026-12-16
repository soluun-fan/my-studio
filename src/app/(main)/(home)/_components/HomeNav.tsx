import Link from "next/link";
import { Plus } from "lucide-react";
import AccountButton from "@/components/auth/AccountButton";
import BrandLogo from "@/components/layout/BrandLogo";
import LanguageSwitch from "@/components/i18n/LanguageSwitch";
import type { Dictionary, Locale } from "@/types/i18n";
import MobileMenu from "./MobileMenu";

type HomeNavProps = { text: Dictionary["home"]["nav"]; cta: string; locale: Locale; signIn: string };

export default function HomeNav({ text, cta, locale, signIn }: HomeNavProps) {
  const links = [
    { href: "#showcase", label: text.showcase },
    { href: "#how", label: text.how },
    { href: "#models", label: text.models },
  ];

  return (
    <header className="absolute inset-x-0 top-0 z-30 bg-gradient-to-b from-black/70 to-transparent">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-8">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5 max-md:min-h-11">
            <BrandLogo className="size-8" />
            <span className="text-[15px] font-semibold tracking-tight">Uran</span>
          </Link>
          <nav className="hidden items-center gap-0.5 text-[13px] text-white/70 lg:flex">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="rounded-lg px-3 py-2 transition hover:bg-white/10 hover:text-white">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          {/* Phones: the language moves into the menu, and the hero / sticky bar carry the call to action. */}
          <span className="contents max-md:hidden">
            <LanguageSwitch locale={locale} />
          </span>
          <AccountButton label={signIn} />
          <Link
            href="/studio"
            data-cta="header"
            aria-label={cta}
            className="flex h-8 items-center justify-center gap-1.5 rounded-full bg-ivory px-4 max-md:hidden text-[13px] font-semibold text-ink-black transition hover:bg-white"
          >
            <Plus className="size-4" />
            <span className="hidden sm:inline">{cta}</span>
          </Link>
          <MobileMenu links={links} locale={locale} text={{ open: text.menu, close: text.menuClose, label: text.menu }} />
        </div>
      </div>
    </header>
  );
}
