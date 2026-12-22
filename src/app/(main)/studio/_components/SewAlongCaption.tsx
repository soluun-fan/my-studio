import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { SewAction } from "@/types/sewAlong";

type SewAlongCaptionProps = { action: SewAction; step: number; total: number; isDone: boolean };

/** The step's title and one large caption, readable from the back of a room, with a note that it is a draft. */
export default function SewAlongCaption({ action, step, total, isDone }: SewAlongCaptionProps) {
  const t = useDictionary().sewAlong;
  const shown = t.steps[action];
  return (
    <div className="pointer-events-none flex flex-col items-center gap-2 px-6 text-center text-white" aria-live="polite">
      <p className="text-[15px] font-semibold tracking-[0.18em] text-white/60 uppercase">{isDone ? t.done : fillTemplate(t.stepOf, { n: String(step + 1), total: String(total) })}</p>
      <h2 className="text-[clamp(32px,4.2vw,58px)] leading-tight font-semibold">{shown.title}</h2>
      <p className="max-w-[40ch] text-[clamp(21px,2.4vw,34px)] leading-snug text-white/90">{shown.caption}</p>
    </div>
  );
}
