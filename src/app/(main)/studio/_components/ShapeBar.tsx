import { Check, LoaderCircle, Shuffle, Trash2 } from "lucide-react";
import { type CSSProperties, useState } from "react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { ShapeKey } from "@/types/shaping";
import { shapeBarTop } from "../_features/shapeBarTop";
import { shapeName } from "../_features/shapeName";
import { useShape } from "../_features/useShape";
import ShapeChoices from "./ShapeChoices";
import ShapeStepper from "./ShapeStepper";

const KEYS: ShapeKey[] = ["long", "wide", "full", "count"];
const PLAIN = "flex h-9 flex-1 items-center justify-center gap-1.5 rounded-md border border-line bg-surface-2 px-2.5 text-[13px] font-medium whitespace-nowrap text-ink transition hover:border-line-strong";
/** Beside the garment, level with the part, where the 3D window is wide. Where it is narrow (phones, split view), across its far end: the part's grips stay free. */
const WIDE = "@2xl:top-(--level) @2xl:right-3 @2xl:w-60 @2xl:-translate-y-1/2", NARROW = "@max-2xl:left-1/2 @max-2xl:-translate-x-1/2";

/** The small bar for the part being shaped (the garment's own lengths have their sliders on the Size step): its name, longer and shorter, fuller and flatter, change it, remove it, done. */
export default function ShapeBar({ isSewing }: { /** The finer cloth is on its way: said here, so nobody waits for it. */ isSewing: boolean }) {
  const shape = useShape(), t = useDictionary().shaping;
  const [openFor, setOpenFor] = useState<string | null>(null);
  if (shape?.target?.kind !== "part") return null;
  const { target } = shape, { id } = target, now = shape.draft ?? shape.spec, { name, place } = shapeName(now, target, t);
  const isOpen = openFor === id, level = shapeBarTop(shape.spec, target);
  return (
    <section aria-label={t.bar.replace("{name}", name)} style={{ "--level": `${level}%` } as CSSProperties}
      className={`absolute z-20 flex w-[calc(100%-1rem)] max-w-96 flex-col gap-2 rounded-xl border border-line-strong bg-surface/95 p-2.5 text-ink shadow-xl backdrop-blur transition-opacity ${WIDE} ${NARROW} ${level > 50 ? "@max-2xl:top-2" : "@max-2xl:bottom-2"} ${shape.draft ? "pointer-events-none opacity-30" : ""}`}>
      <header className="flex items-center gap-2 pl-1">
        <div className="min-w-0 flex-1">
          <h2 className="text-[14px] leading-tight font-semibold">{name}{place && <span className="ml-1.5 inline-block text-[12px] font-normal text-ink-2">{place}</span>}</h2>
          {isSewing && <p role="status" className="flex items-center gap-1 text-[11.5px] leading-tight text-ink-2"><LoaderCircle className="size-3 shrink-0 animate-spin text-accent-strong" aria-hidden />{t.workingShort}</p>}
        </div>
        <button type="button" onClick={() => shape.select(null)} className="flex h-8 items-center gap-1.5 rounded-md bg-accent px-2.5 text-[13px] font-semibold text-accent-ink transition hover:brightness-105"><Check className="size-4" aria-hidden />{t.done}</button>
      </header>
      <div className="flex justify-around gap-2 @2xl:flex-col">
        {KEYS.map((key) => <ShapeStepper key={key} shapeKey={key} now={now} target={target} onPress={shape.press} />)}
      </div>
      {isOpen && <ShapeChoices id={id} shape={shape} onDone={() => setOpenFor(null)} />}
      <div className="flex gap-1.5">
        <button type="button" aria-expanded={isOpen} onClick={() => setOpenFor(isOpen ? null : id)} className={PLAIN}><Shuffle className="size-4" aria-hidden />{t.change}</button>
        <button type="button" title={now.addedParts?.some(({ on }) => on === id) ? t.removeChain : undefined} onClick={() => shape.remove(id)} className={PLAIN}><Trash2 className="size-4" aria-hidden />{t.remove}</button>
      </div>
    </section>
  );
}
