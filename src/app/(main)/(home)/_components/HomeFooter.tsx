import Link from "next/link";
import BrandLogo from "@/components/layout/BrandLogo";
import { SITE } from "@/config/site";
import type { Dictionary } from "@/types/i18n";

/**
 * Dark footer: the logo, the link columns (contact links only for those filled in `src/config/site.ts`), the beta note with a
 * feedback link, and the name set across the full width at the very bottom.
 */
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
    {
      title: text.contactTitle,
      links: [
        { href: SITE.facebook, label: "Facebook" },
        { href: SITE.instagram, label: "Instagram" },
        { href: SITE.email && `mailto:${SITE.email}`, label: text.email },
      ].filter((link) => link.href),
    },
  ].filter((column) => column.links.length > 0);
  const feedbackEmail = SITE.feedbackEmail || SITE.email;

  return (
    <footer className="overflow-hidden border-t border-white/10 bg-charcoal">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-5 pt-16 pb-10 sm:px-8 md:grid-cols-[2fr_repeat(3,1fr)]">
        <div>
          <Link href="/" className="flex items-center gap-2.5 max-md:min-h-11">
            <BrandLogo className="size-8" />
            <span className="font-serif text-[22px] font-medium tracking-[0.32em] text-ivory uppercase">Uran</span>
          </Link>
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <p className="text-[12px] font-medium tracking-[0.24em] text-white/60 uppercase">{column.title}</p>
            <ul className="mt-4 space-y-2.5 max-md:mt-2 max-md:space-y-0">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-[14px] text-white/65 transition hover:text-white max-md:inline-flex max-md:min-h-11 max-md:min-w-11 max-md:items-center">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
        <p className="flex flex-wrap items-center gap-x-4 border-t border-white/10 py-5 text-[13px] text-white/60">
          {text.note}
          {feedbackEmail && (
            <a href={`mailto:${feedbackEmail}`} className="text-white/80 underline underline-offset-4 hover:text-white max-md:inline-flex max-md:min-h-11 max-md:min-w-11 max-md:items-center">
              {text.feedback}
            </a>
          )}
        </p>
      </div>
      <p
        aria-hidden
        className="pointer-events-none -mb-[4vw] text-center font-serif text-[27vw] leading-[0.8] font-normal tracking-[0.04em] text-white/[0.05] select-none"
      >
        URAN
      </p>
    </footer>
  );
}
