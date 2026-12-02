import Link from "next/link";
import { ArrowRight, Box, Shirt } from "lucide-react";
import type { Dictionary } from "@/types/i18n";

/** The two studios as entry cards. */
export default function HomeStudios({ text }: { text: Dictionary["home"]["studios"] }) {
  const studios = [
    { href: "/studio", icon: Box, ...text.tee, badgeClass: "border-ok/40 text-ok" },
    { href: "/dress", icon: Shirt, ...text.dress, badgeClass: "border-accent/40 text-accent" },
  ];

  return (
    <section className="mx-auto max-w-[1280px] px-4 py-12 sm:px-8">
      <h2 className="text-[28px] font-semibold tracking-[-0.02em]">{text.title}</h2>
      <p className="mt-1.5 text-[15px] text-ink-2">{text.lead}</p>
      <div className="mt-6 grid gap-3 md:grid-cols-2">
        {studios.map((studio) => (
          <Link
            key={studio.href}
            href={studio.href}
            className="group flex items-start gap-4 rounded-lg border border-line bg-surface p-5 transition hover:border-line-strong hover:bg-surface-2"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-surface-3 text-accent">
              <studio.icon className="size-5" aria-hidden />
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
