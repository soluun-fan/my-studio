import Link from "next/link";
import type { Dictionary } from "@/types/i18n";
import AlkhanBand from "./AlkhanBand";

type HomeFooterProps = { text: Dictionary["home"]["footer"]; nav: Dictionary["home"]["nav"] };

/** Footer: studio links, page sections, the deel's drafting source and a large wordmark set on the fold. */
export default function HomeFooter({ text, nav }: HomeFooterProps) {
  const columns = [
    { title: text.studioTitle, links: [{ href: "/studio?garment=deel", label: text.deel }] },
    {
      title: text.pageTitle,
      links: [
        { href: "#history", label: nav.features },
        { href: "#ai", label: nav.ai },
        { href: "#measure", label: nav.measure },
        { href: "#materials", label: nav.materials },
      ],
    },
  ];
  return (
    <footer>
      <AlkhanBand className="text-gold/70" />
      <div className="mx-auto grid max-w-[1440px] gap-12 px-4 pt-16 pb-10 sm:px-8 md:grid-cols-12">
        <p className="max-w-[30ch] text-[15px] leading-relaxed text-ink-2 md:col-span-4">{text.tagline}</p>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title} className="md:col-span-2">
            <p className="font-tech text-[12px] tracking-[0.12em] text-ink-3 uppercase">{column.title}</p>
            <ul className="mt-4 space-y-2.5 text-[14px]">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-ink transition hover:text-accent">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div className="md:col-span-3 md:col-start-10">
          <p className="font-tech text-[12px] tracking-[0.12em] text-ink-3 uppercase">{text.sourceTitle}</p>
          <p className="mt-4 text-[14px] leading-relaxed text-ink-2">{text.source}</p>
          <p className="mt-3 text-[12px] leading-relaxed text-ink-3">{text.photoCredit}</p>
        </div>
      </div>
      <div className="mx-auto flex max-w-[1440px] items-end justify-between gap-6 overflow-hidden px-4 pb-6 sm:px-8">
        <span aria-hidden className="font-display text-[clamp(96px,22vw,340px)] leading-[0.75] font-light tracking-[-0.04em] text-ink">
          Uran
        </span>
        <p className="pb-3 font-tech text-[12px] text-ink-3">{text.note}</p>
      </div>
    </footer>
  );
}
