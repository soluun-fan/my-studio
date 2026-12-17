"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useCardLoop } from "../_features/useCardLoop";
import ModelCard, { type ModelCardProps } from "./ModelCard";

/** How many times the designs are laid side by side: enough that the widest screen never sees the end of the strip. */
const COPIES = [0, 1, 2, 3];
const ARROW = "flex size-12 items-center justify-center text-ink-black/70 transition hover:text-burgundy";

type ModelRowProps = { title: string; text: { previous: string; next: string }; cards: ModelCardProps[] };

/** The designs in one endless row that drifts by itself; it can be dragged, swiped, wheeled or stepped with the arrows. */
export default function ModelRow({ title, text, cards }: ModelRowProps) {
  const { ref, step } = useCardLoop(cards.length);
  return (
    <>
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-6 px-5 sm:px-8">
        <h2 id="models-title" className="text-[28px] leading-[1.1] font-medium tracking-[-0.03em] text-balance sm:text-[40px]">{title}</h2>
        <div className="-mr-3 flex shrink-0">
          <button type="button" aria-label={text.previous} onClick={() => step(-1)} className={ARROW}><ArrowLeft className="size-6" strokeWidth={1.25} aria-hidden /></button>
          <button type="button" aria-label={text.next} onClick={() => step(1)} className={ARROW}><ArrowRight className="size-6" strokeWidth={1.25} aria-hidden /></button>
        </div>
      </div>
      <div className="overflow-clip">
        <ul ref={ref} aria-labelledby="models-title" className="flex w-max cursor-grab touch-pan-y will-change-transform select-none active:cursor-grabbing">
          {COPIES.flatMap((copy) => cards.map((card) => <ModelCard key={`${copy}-${card.slug}`} {...card} isCopy={copy > 0} />))}
        </ul>
      </div>
    </>
  );
}
