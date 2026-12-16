"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useCallback, useState } from "react";
import LanguageSwitch from "@/components/i18n/LanguageSwitch";
import type { Locale } from "@/types/i18n";
import { useModalFocus } from "../_features/useModalFocus";

type MobileMenuProps = { links: { href: string; label: string }[]; locale: Locale; text: { open: string; close: string; label: string } };

/**
 * Below lg: the page's links behind a menu button, as a full-screen panel (focus kept inside, Escape closes). On phones the
 * language switch lives here too (the header has no room for it).
 */
export default function MobileMenu({ links, locale, text }: MobileMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const close = useCallback(() => setIsOpen(false), []);
  const panelRef = useModalFocus(isOpen, close);
  return (
    <div className="lg:hidden">
      <button type="button" onClick={() => setIsOpen(true)} aria-expanded={isOpen} aria-controls="home-menu" aria-label={text.open}
        className="flex size-11 items-center justify-center rounded-full text-white/85 transition hover:bg-white/10 hover:text-white">
        <Menu className="size-5" aria-hidden />
      </button>
      {isOpen && (
        <div id="home-menu" ref={panelRef} role="dialog" aria-modal="true" aria-label={text.label} className="fixed inset-0 z-50 flex flex-col bg-black px-5 pt-[env(safe-area-inset-top)]">
          <div className="flex h-14 items-center justify-between">
            <span className="md:invisible">
              <LanguageSwitch locale={locale} isLarge />
            </span>
            <button type="button" onClick={close} aria-label={text.close} className="flex size-11 items-center justify-center rounded-full text-white/85 hover:bg-white/10 hover:text-white">
              <X className="size-5" aria-hidden />
            </button>
          </div>
          <nav aria-label={text.label} className="mt-6 flex flex-col">
            {links.map((link) => (
              <Link key={link.href} href={link.href} onClick={close} className="flex min-h-14 items-center border-b border-white/10 text-[22px] font-semibold tracking-[-0.02em] text-white">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </div>
  );
}
