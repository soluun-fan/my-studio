import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { FabricId } from "@/types/fabric";
import type { DraftedPattern } from "@/types/pattern";
import { patternChecks } from "../_features/patternChecks";
import { lengthValue } from "../_features/lengthValue";
import { useStudioSettings } from "../_features/useStudioSettings";

/**
 * Floating note over the 2D window, only when something is wrong: the sleeve cap no longer fits the armhole (judged for the
 * chosen fabric), or seams sewn together are no longer the same length (points moved by hand). When all is well the status bar
 * says so, and the pattern stays clear.
 */
export default function FitNote({ pattern, material }: { pattern: DraftedPattern; material: FabricId }) {
  const t = useDictionary(), { units } = useStudioSettings(), unit = t.pattern.units[units];
  const { capEase, isCapEaseOk: isMatched, seamGap, isSeamOk } = patternChecks(pattern, material);
  // Garments without a sleeve have no cap to compare with the armhole.
  const hasSleeve = pattern.sleeveCapLength > 0;
  if ((!hasSleeve || isMatched) && isSeamOk) return null;
  const ease = `${capEase >= 0 ? "+" : ""}${lengthValue(capEase, units)}`;

  return (
    <p className="absolute top-3 left-3 z-10 max-w-[calc(100%-1.5rem)] rounded-md border border-line bg-surface/90 px-2.5 py-1 text-[12px] text-ink-2 backdrop-blur">
      {hasSleeve && (
        <>
          {fillTemplate(t.studio.canvas.fitNote, { armhole: lengthValue(pattern.armholeLength, units), cap: lengthValue(pattern.sleeveCapLength, units), unit })}
          {" · "}
          <span className={isMatched ? "font-semibold text-ink" : "font-semibold text-warn"}>
            {fillTemplate(t.studio.canvas.ease, { ease, unit })} {isMatched ? "✓" : "!"}
          </span>
        </>
      )}
      {!isSeamOk && (
        <span role="status" className="font-semibold text-warn">
          {hasSleeve && " · "}
          {fillTemplate(t.toolbar.seamGap, { gap: lengthValue(seamGap, units), unit })} !
        </span>
      )}
    </p>
  );
}
