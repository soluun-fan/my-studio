import Link from "next/link";
import { Plus, Scissors } from "lucide-react";
import LanguageSwitch from "@/components/i18n/LanguageSwitch";
import type { Dictionary, Locale } from "@/types/i18n";

type HomeNavProps = { text: Dictionary["home"]["nav"]; locale: Locale };

export default function HomeNav({ text, locale }: HomeNavProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-ink/15 bg-app/90 backdrop-blur">
      <div className="mx-auto flex h-12 max-w-[1280px] items-center justify-between gap-3 px-4 sm:px-8">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5">
            <Scissors className="size-4 text-accent" aria-hidden />
            <span className="text-[15px] font-semibold tracking-tight">Uran</span>
          </Link>
          <nav className="hidden items-center gap-0.5 text-[13px] text-ink-2 md:flex">
            <a href="#models" className="rounded-lg px-3 py-2 hover:bg-surface hover:text-ink">
              {text.models}
            </a>
            <a href="#how" className="rounded-lg px-3 py-2 hover:bg-surface hover:text-ink">
              {text.how}
            </a>
            <Link href="/dress" className="rounded-lg px-3 py-2 hover:bg-surface hover:text-ink">
              {text.dress}
            </Link>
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
