import Link from "next/link";
import BrandLogo from "@/components/layout/BrandLogo";
import type { Dictionary } from "@/types/i18n";

/** Dark footer: tagline, two link columns, and the name set across the full width at the very bottom. */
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
        { href: "#showcase", label: text.showcase },
        { href: "#how", label: text.how },
      ],
    },
  ];

  return (
    <footer className="overflow-hidden border-t border-white/10 bg-black">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-5 pt-16 pb-10 sm:px-8 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <Link href="/" className="flex items-center gap-2.5">
            <BrandLogo className="size-8" />
            <span className="text-[15px] font-semibold tracking-tight text-white">Uran</span>
          </Link>
          <p className="mt-4 max-w-[22rem] text-[14px] leading-relaxed text-white/50">{text.tagline}</p>
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <p className="text-[11px] font-medium tracking-[0.24em] text-white/35 uppercase">{column.title}</p>
            <ul className="mt-4 space-y-2.5">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-[14px] text-white/65 transition hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
        <p className="border-t border-white/10 py-5 text-[12.5px] text-white/35">{text.note}</p>
      </div>
      <p
        aria-hidden
        className="pointer-events-none -mb-[4vw] text-center text-[27vw] leading-[0.8] font-semibold tracking-[-0.07em] text-white/[0.05] select-none"
      >
        URAN
      </p>
    </footer>
  );
}
