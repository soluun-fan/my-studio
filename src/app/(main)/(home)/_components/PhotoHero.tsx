import Image from "next/image";
import type { CSSProperties } from "react";
import type { Dictionary } from "@/types/i18n";
import { HERO_PHOTO } from "../_features/heroPhoto";
import StoryHero from "./StoryHero";
import UlziiKnot from "./UlziiKnot";

type PhotoHeroProps = {
  hero: Dictionary["home"]["hero"];
  action: string;
};

const PHOTO_MASK = {
  maskImage: "var(--photo-fade)",
  WebkitMaskImage: "var(--photo-fade)",
  maskComposite: "intersect",
  WebkitMaskComposite: "source-in",
  "--delay": "0.3s",
} as CSSProperties;

const PHOTO_FADE =
  "[--photo-fade:linear-gradient(to_right,transparent,#000_12%,#000_88%,transparent),linear-gradient(to_bottom,transparent,#000_8%,#000_52%,transparent_94%)] lg:[--photo-fade:linear-gradient(to_right,transparent,#000_14%,#000_86%,transparent),linear-gradient(to_bottom,transparent,#000_9%,#000_80%,transparent)]";

export default function PhotoHero({ hero, action }: PhotoHeroProps) {
  return (
    <section aria-labelledby="hero-title" className="night relative overflow-hidden bg-[radial-gradient(ellipse_70%_85%_at_72%_45%,#0c253d_0%,#061a32_45%,#020b1a_100%)]">
      <div aria-hidden className="pointer-events-none absolute top-[8%] right-[6%] h-[70%] w-[48%] bg-[radial-gradient(ellipse_50%_50%_at_50%_50%,rgba(200,163,92,0.16),transparent_70%)]" />
      <div className="relative mx-auto grid max-w-[1440px] lg:h-[calc(100svh-4rem)] lg:min-h-[640px] lg:grid-cols-[46%_54%]">
        <div className="relative flex justify-center lg:order-2 lg:h-full lg:items-end">
          <Image
            src={HERO_PHOTO.src}
            alt={hero.photoAlt}
            width={HERO_PHOTO.width}
            height={HERO_PHOTO.height}
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className={`appear h-auto w-full max-w-[560px] lg:h-[96%] lg:w-auto lg:max-w-none ${PHOTO_FADE}`}
            style={PHOTO_MASK}
          />
        </div>
        <div className="relative z-10 -mt-20 px-5 pb-16 sm:-mt-32 sm:px-8 lg:order-1 lg:mt-0 lg:h-full lg:pb-0 lg:pl-8">
          <UlziiKnot className="pointer-events-none absolute top-1/2 left-0 -z-10 hidden size-[min(44vw,560px)] -translate-x-[22%] -translate-y-1/2 text-gold opacity-[0.11] [--ornament-gap:#061a32] lg:block" />
          <StoryHero text={hero} action={action} />
        </div>
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-[linear-gradient(180deg,transparent,var(--paper))] lg:h-20" />
    </section>
  );
}
