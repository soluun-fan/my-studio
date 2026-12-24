import Image from "next/image";
import type { CSSProperties } from "react";
import { STYLE_PRESETS } from "@/lib/constants";
import type { Dictionary } from "@/types/i18n";
import PatternThumbnail from "./PatternThumbnail";

type HeroFigureProps = { alt: string; patternAlt: string; labels: Dictionary["pattern"] };

/**
 * The hero's one figure (shown nowhere else on the page): the relaxed tee over wide trousers, head to foot, sewn in our 3D
 * studio and cut out on the grey (the hero's link opens the same outfit), and behind it the tee's own pattern, drawn large in black.
 * Fills its parent.
 */
export default function HeroFigure({ alt, patternAlt, labels }: HeroFigureProps) {
  const { spec } = STYLE_PRESETS[0];
  return (
    <>
      <div className="hero-fade absolute inset-x-0 top-[6%] h-[72%]" style={{ "--d": "500ms" } as CSSProperties}>
        <div className="uran light h-full opacity-60 [&_svg]:text-onyx">
          <PatternThumbnail spec={spec} label={patternAlt} labels={labels} />
        </div>
      </div>
      <div className="hero-figure absolute inset-x-0 top-3 bottom-20 lg:top-6 lg:bottom-6">
        <Image src="/models/cutout/hero-outfit.webp" alt={alt} fill preload loading="eager" sizes="(min-width: 1024px) 40vw, 70vw" className="object-contain object-bottom" />
      </div>
    </>
  );
}
