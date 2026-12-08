import PanelSection from "@/components/workspace/PanelSection";
import type { DressDesign } from "@/types/dressPattern";
import type { Dictionary } from "@/types/i18n";
import { dressHref } from "../_features/dressHref";
import type { DressView } from "../_features/parseViewParam";
import ChoiceRow from "./ChoiceRow";

type DesignControlsProps = { design: DressDesign; view: DressView; text: Dictionary["dress"]["design"] };

type ChoiceKey = "fit" | "skirt" | "length" | "closure" | "fabric";

/** Left panel: one collapsible group per design property. Block view only needs the fit. */
export default function DesignControls({ design, view, text }: DesignControlsProps) {
  const keys: ChoiceKey[] = view === "pattern" ? ["fit", "skirt", "length", "closure", "fabric"] : ["fit"];

  return (
    <div>
      {keys.map((key) => {
        const labels: Record<string, string> = text.options[key];
        return (
          <ChoiceRow
            key={key}
            label={text[key]}
            selected={design[key]}
            options={Object.keys(labels).map((value) => ({
              value,
              label: labels[value],
              href: dressHref({ ...design, [key]: value }, view, "true"),
            }))}
          />
        );
      })}
      {view === "pattern" && (
        <PanelSection title={text.sleeve} defaultOpen={false}>
          <p className="text-[12px] leading-relaxed text-ink-3">{text.sleeveNote}</p>
        </PanelSection>
      )}
    </div>
  );
}
