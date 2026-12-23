import Image from "next/image";
import { ArrowRight } from "lucide-react";
import type { Dictionary } from "@/types/i18n";
import type { GarmentSpec } from "@/types/pattern";
import PatternThumbnail from "./PatternThumbnail";

type PhotoToPatternExampleProps = {
  text: Dictionary["home"]["how"]["example"];
  photo: string;
  spec: GarmentSpec;
  labels: Dictionary["pattern"];
};

/** Step 01 on paper: a tee's photo, and the pattern Uran drafts for it (the real draft of that design, not a drawing). */
export default function PhotoToPatternExample({ text, photo, spec, labels }: PhotoToPatternExampleProps) {
  return (
    <figure className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-6">
      <div>
        <div className="relative aspect-[3/4] overflow-hidden bg-ink-black outline outline-1 outline-offset-[8px] outline-ink-black/15">
          <Image src={photo} alt={text.photoAlt} fill sizes="(min-width: 1024px) 26vw, 45vw" className="object-cover" />
        </div>
        <figcaption className="mt-5 text-[11px] font-medium tracking-[0.28em] text-ink-black/55 uppercase">{text.photo}</figcaption>
      </div>
      <span className="flex size-10 items-center justify-center rounded-full bg-ink-black text-ivory max-sm:size-8">
        <ArrowRight className="size-4" aria-hidden />
      </span>
      <div>
        <div className="uran light flex aspect-[3/4] items-center justify-center bg-white p-4 outline outline-1 outline-offset-[8px] outline-ink-black/15 sm:p-8">
          <PatternThumbnail spec={spec} label={text.patternAlt} labels={labels} />
        </div>
        <p className="mt-5 text-[11px] font-medium tracking-[0.28em] text-ink-black/55 uppercase">{text.pattern}</p>
      </div>
    </figure>
  );
}
