"use client";

import Image from "next/image";
import type { Dictionary } from "@/types/i18n";
import { useActiveStep } from "../_features/useActiveStep";
import ShowcasePanel from "./ShowcasePanel";

type ShowcaseSectionProps = { text: Dictionary["home"]["landing"]["showcase"] };

/**
 * The 3D experience, told while scrolling: on wide screens the picture stays pinned and changes as each step passes
 * the middle of the screen; on phones each step carries its own picture.
 */
export default function ShowcaseSection({ text }: ShowcaseSectionProps) {
  const { activeIndex, stepRef } = useActiveStep(text.items.length);

  return (
    <section id="showcase" className="relative scroll-mt-16 bg-black">
      <div className="mx-auto max-w-[1440px] px-5 pt-24 sm:px-8 sm:pt-32">
        <p className="text-[11.5px] font-medium tracking-[0.28em] text-white/45 uppercase">{text.eyebrow}</p>
        <h2 className="mt-4 max-w-4xl text-[40px] leading-[1.02] font-semibold tracking-[-0.04em] text-white sm:text-[72px]">{text.title}</h2>
      </div>

      <div className="mx-auto grid max-w-[1440px] px-5 sm:px-8 lg:grid-cols-12 lg:gap-14">
        <div className="sticky top-0 hidden h-svh items-center lg:col-span-7 lg:flex">
          <div className="relative aspect-[4/5] max-h-[82svh] w-full overflow-hidden bg-[#0b0d12]">
            {text.items.map((item, index) => (
              <Image
                key={item.href}
                src={item.image}
                alt={item.imageAlt}
                fill
                sizes="(min-width: 1024px) 760px, 100vw"
                className={`object-cover transition duration-[1200ms] ease-out ${
                  index === activeIndex ? "scale-100 opacity-100" : "scale-[1.06] opacity-0"
                }`}
              />
            ))}
            <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_80%_70%_at_50%_45%,transparent_45%,rgba(0,0,0,0.65)_100%)]" />
            <p className="absolute bottom-5 left-5 text-[11px] font-medium tracking-[0.24em] text-white/55 uppercase tabular-nums">
              0{activeIndex + 1} / 0{text.items.length}
            </p>
          </div>
        </div>

        <div className="lg:col-span-5">
          {text.items.map((item, index) => (
            <ShowcasePanel key={item.href} item={item} isActive={index === activeIndex} stepRef={stepRef(index)} />
          ))}
        </div>
      </div>
    </section>
  );
}
