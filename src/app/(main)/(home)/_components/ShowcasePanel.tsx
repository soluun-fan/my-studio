import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Dictionary } from "@/types/i18n";
import ShowcaseMedia from "./ShowcaseMedia";

type ShowcasePanelProps = { item: Dictionary["home"]["landing"]["showcase"]["items"][number] };

/** One card of the 3D story: its picture (or film), then the tag, a short text and the way into the studio. */
export default function ShowcasePanel({ item }: ShowcasePanelProps) {
  return (
    <article>
      <Link href={item.href} className="relative block aspect-[4/3] overflow-hidden bg-[#0b0d12] lg:aspect-[16/10]">
        <ShowcaseMedia image={item.image} alt={item.imageAlt} video={item.video} sizes="(min-width: 1024px) 50vw, 100vw" />
      </Link>
      <p className="mt-6 text-[11px] font-medium tracking-[0.28em] text-taupe uppercase">{item.tag}</p>
      <h3 className="mt-3 font-serif text-[30px] leading-[1.05] font-normal text-ivory sm:text-[40px]">{item.title}</h3>
      <p className="mt-3 max-w-md text-[15.5px] leading-relaxed text-white/60">{item.text}</p>
      <Link
        href={item.href}
        className="group relative mt-5 inline-flex items-center gap-2 border-b border-white/25 pb-1 text-[11.5px] font-medium tracking-[0.2em] text-white uppercase transition hover:border-white after:absolute after:inset-x-0 after:-inset-y-2.5 md:after:hidden"
      >
        {item.cta}
        <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
      </Link>
    </article>
  );
}
