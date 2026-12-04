import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Dictionary } from "@/types/i18n";
import DressFormIcon from "./illustrations/DressFormIcon";
import Sticker from "./illustrations/Sticker";
import TeeIcon from "./illustrations/TeeIcon";
import SectionHeading from "./SectionHeading";

/** The two studios as entry cards. */
export default function HomeStudios({ text }: { text: Dictionary["home"]["studios"] }) {
  const studios = [
    { href: "/studio", icon: TeeIcon, ...text.tee, badgeClass: "border-ok/40 text-ok" },
    { href: "/dress", icon: DressFormIcon, ...text.dress, badgeClass: "border-accent/40 text-accent" },
  ];

  return (
    <section className="mx-auto max-w-[1280px] px-4 py-20 sm:px-8">
      <SectionHeading title={text.title} lead={text.lead} />
      <div className="mt-8 grid gap-3 md:grid-cols-2">
        {studios.map((studio) => (
          <Link
            key={studio.href}
            href={studio.href}
            className="group flex items-center gap-5 rounded-lg border border-line bg-surface p-5 transition hover:border-line-strong hover:bg-surface-2"
          >
            <span className="flex size-20 shrink-0 items-center justify-center rounded-lg bg-app">
              <Sticker className="-rotate-6 transition duration-300 group-hover:rotate-3 group-hover:scale-110">
                <studio.icon className="size-14" />
              </Sticker>
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2">
                <span className="text-[16px] font-semibold">{studio.name}</span>
                <span className={`rounded border px-1.5 py-px text-[10.5px] font-semibold uppercase ${studio.badgeClass}`}>{studio.badge}</span>
              </span>
              <span className="mt-1 block text-[13.5px] leading-relaxed text-ink-2">{studio.text}</span>
              <span className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-accent">
                {text.open}
                <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" />
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
