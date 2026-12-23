import Image from "next/image";
import type { CSSProperties } from "react";
import { HERO_IMAGE } from "@/config/heroImage";
import type { Dictionary } from "@/types/i18n";
import HeroFitLine from "./HeroFitLine";
import HeroMark from "./HeroMark";

type HeroFigureProps = { text: Dictionary["home"]["landing"]["hero"] };

/** Where the notes point on the tee render (% of the whole picture, which the box always shows uncropped from md up): the crew neck, the dropped shoulder. */
const MARKS = [
  { x: 55, y: 33 },
  { x: 62.5, y: 41 },
];
// Phones: in the page's flow under the headline and the photo card (`order-2`); from md up laid over the section, right of the copy.
const BOX =
  "relative order-2 h-[68svh] w-full md:absolute md:order-none md:inset-x-auto md:top-0 md:left-1/2 md:h-full md:w-auto md:aspect-[1800/1481] md:-translate-x-1/2 lg:left-[66%]";
// Across the chest of the tee.
const FIT = { from: 38.5, to: 61.5, y: 56 };

/**
 * The garment sewn in our 3D studio. Phones: the figure under the headline and photo card, fading into black at both ends. From md up:
 * the whole picture at its own shape (so nothing is cut and the marks stay on the garment), its grey wall melting into
 * the page; centred on tablets, right of the copy from lg. A warm glow from the fabric sits behind it; from xl the
 * tailor's notes and a dimension line draw themselves on.
 */
export default function HeroFigure({ text }: HeroFigureProps) {
  return (
    <>
      <div className={`${BOX} -z-20`}>
        <div
          aria-hidden
          className="hero-fade absolute inset-[8%_18%_0] rounded-full bg-[radial-gradient(closest-side,rgba(226,106,64,0.32),rgba(118,59,67,0.18)_55%,transparent)] blur-3xl max-md:hidden"
          style={{ "--d": "400ms" } as CSSProperties}
        />
        <div className="hero-figure hero-mask absolute inset-0 overflow-hidden">
          <Image
            src={HERO_IMAGE}
            alt={text.imageAlt}
            fill
            preload
            loading="eager"
            sizes="(min-width: 768px) 180vh, 100vw"
            className="object-cover max-md:object-[50%_30%]"
          />
        </div>
        <div aria-hidden className="absolute inset-x-0 -top-px h-1/4 bg-gradient-to-b from-black to-transparent md:hidden" />
        <div
          aria-hidden
          className="absolute inset-x-0 -bottom-px h-1/3 bg-gradient-to-t from-black via-black/80 to-transparent md:hidden"
        />
      </div>
      {/* The notes sit above the page's fades (the picture sits under them), on a box laid out exactly like the picture's. */}
      <div
        aria-hidden
        className={`${BOX} pointer-events-none z-0 hidden xl:block`}
      >
        {text.marks.map((mark, index) => (
          <HeroMark
            key={mark.label}
            at={MARKS[index]}
            label={mark.label}
            note={mark.note}
            delay={1500 + index * 450}
          />
        ))}
        <HeroFitLine
          from={FIT.from}
          to={FIT.to}
          y={FIT.y}
          label={text.fit}
          delay={2500}
        />
      </div>
    </>
  );
}
