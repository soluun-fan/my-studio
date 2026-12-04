import Link from "next/link";
import { Scissors } from "lucide-react";
import type { Dictionary } from "@/types/i18n";

export default function HomeFooter({ text }: { text: Dictionary["home"]["footer"] }) {
  const columns = [
    {
      title: text.productTitle,
      links: [
        { href: "/studio", label: text.tee },
        { href: "/dress", label: text.dress },
        { href: "#models", label: text.models },
      ],
    },
    {
      title: text.learnTitle,
      links: [
        { href: "#features", label: text.features },
        { href: "#how", label: text.how },
        { href: "#faq", label: text.faq },
      ],
    },
  ];

  return (
    <footer className="mt-10 border-t border-line bg-surface">
      <div className="mx-auto grid max-w-[1280px] gap-10 px-4 py-12 sm:px-8 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <Link href="/" className="flex items-center gap-2.5">
            <Scissors className="size-4 text-accent" aria-hidden />
            <span className="text-[15px] font-semibold tracking-tight">Uran</span>
          </Link>
          <p className="mt-3 max-w-[22rem] text-[14px] leading-relaxed text-ink-2">{text.tagline}</p>
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <p className="text-[12px] font-semibold tracking-[0.08em] text-ink-3 uppercase">{column.title}</p>
            <ul className="mt-3 space-y-2">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-[14px] text-ink-2 transition hover:text-accent">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-[1280px] px-4 py-5 text-[13px] text-ink-3 sm:px-8">{text.note}</p>
      </div>
    </footer>
  );
}
