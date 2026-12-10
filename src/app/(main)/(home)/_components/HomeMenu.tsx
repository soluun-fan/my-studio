"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import PrimaryAction from "./PrimaryAction";

type HomeMenuProps = {
  links: { href: string; label: string }[];
  action: string;
  text: { label: string; menu: string; close: string };
};

export default function HomeMenu({ links, action, text }: HomeMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);

  useEffect(() => {
    if (!isOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isOpen]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls="home-menu"
        aria-label={isOpen ? text.close : text.menu}
        onClick={() => setIsOpen(!isOpen)}
        className="grid size-11 place-items-center rounded-full text-ink transition hover:bg-ink/5"
      >
        {isOpen ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
      </button>
      {isOpen && (
        <nav id="home-menu" aria-label={text.label} className="absolute inset-x-0 top-full border-b border-line bg-paper px-4 pt-2 pb-6 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.35)] sm:px-8">
          <ul className="divide-y divide-line">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} onClick={close} className="flex min-h-12 items-center text-[17px] text-ink transition hover:text-accent">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <PrimaryAction label={action} tone="ink" onClick={close} className="mt-5 w-full" />
        </nav>
      )}
    </div>
  );
}
