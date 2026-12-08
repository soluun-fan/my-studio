import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { FabricId } from "@/types/fabric";
import type { DraftedPattern } from "@/types/pattern";
import { patternChecks } from "../_features/patternChecks";

/** Floating note: armhole vs sleeve-cap length, so the user can see the sleeve fits (judged for the chosen fabric). */
export default function FitNote({ pattern, material }: { pattern: DraftedPattern; material: FabricId }) {
  const t = useDictionary().studio.canvas;
  // Garments without a sleeve have no cap to compare with the armhole.
  if (pattern.sleeveCapLength === 0) return null;
  const { capEase, isCapEaseOk: isMatched } = patternChecks(pattern, material);
  const ease = `${capEase >= 0 ? "+" : ""}${capEase.toFixed(1)}`;

  return (
    <p className="absolute top-3 left-3 z-10 max-w-[calc(100%-1.5rem)] rounded-md border border-line bg-surface/90 px-2.5 py-1 text-[12px] text-ink-2 backdrop-blur">
      {fillTemplate(t.fitNote, { armhole: pattern.armholeLength.toFixed(1), cap: pattern.sleeveCapLength.toFixed(1) })}
      {" · "}
      <span className={isMatched ? "font-semibold text-ink" : "font-semibold text-warn"}>
        {fillTemplate(t.ease, { ease })} {isMatched ? "✓" : "!"}
      </span>
    </p>
  );
}
