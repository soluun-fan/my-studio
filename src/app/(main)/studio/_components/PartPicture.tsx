import type { PartRecipeId } from "@/types/shaping";
import { PART_PICTURES } from "../_features/partPictures";

/** A small drawing of a ready-made part: the part in the accent colour on a faint garment. */
export default function PartPicture({ id, className }: { id: PartRecipeId; className?: string }) {
  const { garment, part, lines } = PART_PICTURES[id];
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden fill="none" strokeLinejoin="round" strokeLinecap="round">
      <path d={garment} className="fill-surface-3 stroke-ink-3" strokeWidth={1.2} />
      <path d={part} className="fill-accent stroke-accent-ink" strokeWidth={1.4} />
      <path d={lines} className="stroke-accent-ink" strokeWidth={1} opacity={0.55} />
    </svg>
  );
}
