import Link from "next/link";
import { Plus } from "lucide-react";
import BrandLogo from "@/components/layout/BrandLogo";
import LanguageSwitch from "@/components/i18n/LanguageSwitch";
import type { Dictionary, Locale } from "@/types/i18n";

type HomeNavProps = { text: Dictionary["home"]["nav"]; locale: Locale };

export default function HomeNav({ text, locale }: HomeNavProps) {
  const links = [
    { href: "#models", label: text.models },
    { href: "#features", label: text.features },
    { href: "#how", label: text.how },
    { href: "#faq", label: text.faq },
    { href: "/dress", label: text.dress },
  ];

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-app/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-between gap-3 px-4 sm:px-8">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5">
            <BrandLogo className="size-8" />
            <span className="text-[15px] font-semibold tracking-tight">Uran</span>
          </Link>
          <nav className="hidden items-center gap-0.5 text-[13px] text-ink-2 lg:flex">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="rounded-lg px-3 py-2 transition hover:bg-surface hover:text-ink">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <LanguageSwitch locale={locale} />
          <Link
            href="/studio"
            className="flex h-8 items-center gap-1.5 rounded-md bg-accent px-3 text-[13px] font-semibold text-accent-ink transition hover:brightness-110"
          >
            <Plus className="size-4" />
            <span className="hidden sm:inline">{text.newPattern}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
