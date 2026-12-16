import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Dictionary } from "@/types/i18n";

type LookbookFeatureProps = { study: Dictionary["home"]["models"]["study"]; openLabel: string };

/** The lookbook's opening spread: the construction study, wide, with its caption beside it. */
export default function LookbookFeature({ study, openLabel }: LookbookFeatureProps) {
  return (
    <Link href={study.href} className="group grid items-end gap-8 lg:grid-cols-12 lg:gap-12">
      <div className="relative aspect-[16/10] overflow-hidden bg-ink-black max-md:aspect-[3/4] lg:col-span-9">
        <Image
          src={study.image}
          alt={study.imageAlt}
          fill
          sizes="(min-width: 1024px) 75vw, 100vw"
          className="object-cover transition duration-[1400ms] ease-out group-hover:scale-[1.03]"
        />
      </div>
      <div className="lg:col-span-3 lg:pb-2">
        <p className="text-[12px] font-semibold tracking-[0.22em] text-burgundy uppercase">{study.tag}</p>
        <h3 className="mt-3 text-[30px] leading-tight font-semibold tracking-[-0.025em] text-ink-black">{study.title}</h3>
        <p className="mt-3 text-[14.5px] leading-relaxed text-ink-black/60">{study.text}</p>
        <span className="mt-6 inline-flex items-center gap-1.5 border-b border-ink-black/25 pb-0.5 text-[13px] font-medium text-ink-black transition group-hover:border-burgundy group-hover:text-burgundy">
          {openLabel}
          <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" aria-hidden />
        </span>
      </div>
    </Link>
  );
}
