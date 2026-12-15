import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Dictionary } from "@/types/i18n";

type ShowcasePanelProps = {
  item: Dictionary["home"]["landing"]["showcase"]["items"][number];
  isActive: boolean;
  stepRef: (element: HTMLElement | null) => void;
};

/** One step of the 3D story: a short text that brightens while it is the step in view; on phones, its own picture above. */
export default function ShowcasePanel({ item, isActive, stepRef }: ShowcasePanelProps) {
  return (
    <article ref={stepRef} className="flex flex-col justify-center py-16 lg:min-h-svh lg:py-0">
      <Link href={item.href} className="relative mb-8 block aspect-[4/5] overflow-hidden bg-[#0b0d12] lg:hidden">
        <Image src={item.image} alt={item.imageAlt} fill sizes="100vw" className="object-cover" />
      </Link>
      <div className={`transition duration-700 ${isActive ? "opacity-100" : "lg:opacity-30"}`}>
        <p className="text-[11.5px] font-medium tracking-[0.24em] text-taupe uppercase">{item.tag}</p>
        <h3 className="mt-5 text-[32px] leading-[1.06] font-semibold tracking-[-0.03em] text-white sm:text-[44px]">{item.title}</h3>
        <p className="mt-6 max-w-md text-[16px] leading-relaxed text-white/60">{item.text}</p>
        <Link
          href={item.href}
          className="group mt-10 inline-flex items-center gap-2 border-b border-white/25 pb-1 text-[14px] font-medium text-white transition hover:border-white"
        >
          {item.cta}
          <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
        </Link>
      </div>
    </article>
  );
}
