import { useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight, Shirt } from "lucide-react";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { STUDIO_STEPS } from "../_features/studioSteps";
import type { StudioGuide } from "../_features/useStudioStep";

type StepPanelProps = {
  guide: StudioGuide;
  /** The garment being made, named on the Style step, with the way to another one (its picture cards, in this panel). */
  garment: { name: string; onChange: () => void };
  children: React.ReactNode;
};

/**
 * The studio's one panel: which step this is and what to do in it, the step's own controls, then Back and the step's one pink
 * button (D-103: «Эсгүүр гаргах» on Size, «Оёж үзэх» on Pattern; the last step's is its print button). A new step
 * opens at its top (on a phone the page scrolls back to the panel's head), never where the last one was left scrolled.
 */
export default function StepPanel({ guide, garment, children }: StepPanelProps) {
  const t = useDictionary().steps;
  const scroller = useRef<HTMLDivElement>(null), head = useRef<HTMLElement>(null), shownStep = useRef(guide.step);
  useEffect(() => {
    if (shownStep.current === guide.step) return;
    shownStep.current = guide.step;
    scroller.current?.scrollTo({ top: 0 });
    const element = head.current;
    // Phones: the 3D window sticks over the top of the page, so the head counts as hidden under it (its scroll margin).
    if (element && element.getBoundingClientRect().top < (parseFloat(getComputedStyle(element).scrollMarginTop) || 0)) element.scrollIntoView({ block: "start" });
  }, [guide.step]);
  return (
    <aside className="flex flex-col border-line bg-surface lg:order-last lg:min-h-0 lg:w-[360px] lg:border-l">
      <header ref={head} className="scroll-mt-[var(--stage-h,0px)] border-b border-line px-4 py-3">
        <p className="sr-only">{fillTemplate(t.of, { n: guide.index + 1, count: STUDIO_STEPS.length })}. {t.intros[guide.step]}</p>
        <h2 className="text-[18px] font-semibold text-ink">{t.names[guide.step]}</h2>
        {guide.step === "style" && (
          <p className="mt-2 flex items-center gap-2 text-[13px] text-ink-2">
            <Shirt className="size-4 text-ink-3" aria-hidden />{t.garment}: <span className="font-semibold text-ink">{garment.name}</span>
            <button type="button" onClick={garment.onChange} title={t.changeGarmentHint}
              className="ml-auto flex min-h-8 items-center rounded-md border border-line-strong px-2.5 text-[12.5px] font-medium text-ink transition hover:bg-surface-2">
              {t.changeGarment}
            </button>
          </p>
        )}
      </header>
      <div ref={scroller} className="relative lg:min-h-0 lg:flex-1 lg:overflow-y-auto">{children}</div>
      <footer className="flex items-center gap-2 border-t border-line bg-surface p-3 max-lg:sticky max-lg:bottom-0 max-lg:z-20">
        {guide.index > 0 && (
          <button type="button" onClick={guide.back} className="flex h-10 items-center gap-1.5 rounded-md px-3 text-[13px] font-medium text-ink-2 transition hover:bg-surface-2 hover:text-ink">
            <ArrowLeft className="size-4" aria-hidden />{t.back}
          </button>
        )}
        {guide.step !== "print" && (
          <button type="button" onClick={guide.next} className="ml-auto flex h-10 items-center gap-2 rounded-md bg-accent px-5 text-[14px] font-semibold text-accent-ink transition hover:brightness-105">
            {t.primary[guide.step]}<ArrowRight className="size-4" aria-hidden />
          </button>
        )}
      </footer>
    </aside>
  );
}
