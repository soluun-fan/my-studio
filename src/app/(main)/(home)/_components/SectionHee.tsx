import type { ReactNode } from "react";
import KeyCorner from "./KeyCorner";
import UgalzScroll from "./UgalzScroll";
import UlziiKnot from "./UlziiKnot";

type SectionHeeProps = {
  /** The band's background: paper (none), the second paper, or the dark night band. */
  tone: "paper" | "paper-2" | "night";
  motif: "ulzii" | "ugalz";
  side: "left" | "right";
  children: ReactNode;
};

const TONE = {
  paper: "[--ornament-gap:var(--paper)]",
  "paper-2": "bg-paper-2 [--ornament-gap:var(--paper-2)]",
  night: "night [--ornament-gap:var(--night)]",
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
export default function SectionHee({ tone, motif, side, children }: SectionHeeProps) {
  const Motif = motif === "ulzii" ? UlziiKnot : UgalzScroll;
  const strength = tone === "night" ? "opacity-[0.14]" : "opacity-[0.09]";
  return (
    <div className={`relative isolate overflow-x-clip ${TONE[tone]}`}>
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
