import Image from "next/image";
import type { ReactNode } from "react";
import KeyCorner from "./KeyCorner";
import UgalzScroll from "./UgalzScroll";
import UlziiKnot from "./UlziiKnot";

type SectionHeeProps = {
  /** The band's background: paper (none), the second paper, or the dark night band. */
  tone: "paper" | "paper-2" | "night";
  motif: "ulzii" | "ugalz";
  side: "left" | "right";
  /** A steppe photograph behind the band, veiled in the band's colour on the text side. */
  photo?: { src: string; position: string };
  /** Show the photograph only across the band's top on wide screens, fading into the band below. */
  photoTop?: boolean;
  children: ReactNode;
};

const TONE = {
  paper: "[--ornament-gap:var(--paper)]",
  "paper-2": "bg-paper-2 [--ornament-gap:var(--paper-2)]",
  night: "night [--ornament-gap:var(--night)]",
} as const;

const VEIL = {
  paper: "from-[var(--paper)] via-[color-mix(in_oklab,var(--paper)_88%,transparent)] to-[color-mix(in_oklab,var(--paper)_45%,transparent)]",
  "paper-2": "from-[var(--paper-2)] via-[color-mix(in_oklab,var(--paper-2)_88%,transparent)] to-[color-mix(in_oklab,var(--paper-2)_45%,transparent)]",
  night: "from-[var(--night)] via-[color-mix(in_oklab,var(--night)_85%,transparent)] to-[color-mix(in_oklab,var(--night)_40%,transparent)]",
} as const;

const FADE_DOWN = {
  paper: "from-[var(--paper)]",
  "paper-2": "from-[var(--paper-2)]",
  night: "from-[var(--night)]",
} as const;

const MOTIF = {
  ulzii: {
    left: "top-1/2 left-0 size-[300px] -translate-x-1/3 -translate-y-1/2 sm:size-[480px]",
    right: "top-1/2 right-0 size-[300px] translate-x-1/3 -translate-y-1/2 sm:size-[480px]",
  },
  ugalz: {
    left: "bottom-8 left-0 w-[340px] -translate-x-1/4 sm:w-[560px]",
    right: "top-8 right-0 w-[340px] translate-x-1/4 sm:w-[560px]",
  },
} as const;

/**
 * A landing band dressed in Mongolian ornament: the band's background, a large faint өлзий or угалз on one side and
 * алхан хээ corners, all drawn behind the section, which must have no background of its own.
 */
export default function SectionHee({ tone, motif, side, photo, photoTop = false, children }: SectionHeeProps) {
  const Motif = motif === "ulzii" ? UlziiKnot : UgalzScroll;
  const strength = tone === "night" ? "opacity-[0.14]" : "opacity-[0.09]";
  return (
    <div className={`relative isolate overflow-x-clip ${TONE[tone]}`}>
      {photo && (
        <div
          aria-hidden
          className={`pointer-events-none absolute -z-20 overflow-hidden ${photoTop ? "inset-x-0 top-0 hidden h-[720px] lg:block" : "inset-0"}`}
        >
          <Image src={photo.src} alt="" fill sizes="100vw" className="ken-burns object-cover" style={{ objectPosition: photo.position }} />
          <div className={`absolute inset-0 bg-linear-to-b from-40% lg:bg-linear-to-r lg:from-30% ${VEIL[tone]}`} />
          {photoTop && <div className={`absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t to-transparent ${FADE_DOWN[tone]}`} />}
        </div>
      )}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 text-gold">
        <Motif className={`absolute ${MOTIF[motif][side]} ${strength}`} />
        <div className="relative mx-auto h-full max-w-[1440px] opacity-55">
          <KeyCorner className="absolute top-5 left-3 size-10 sm:top-8 sm:left-6 sm:size-14" />
          <KeyCorner className="absolute right-3 bottom-5 size-10 rotate-180 sm:right-6 sm:bottom-8 sm:size-14" />
        </div>
      </div>
      {children}
    </div>
  );
}
