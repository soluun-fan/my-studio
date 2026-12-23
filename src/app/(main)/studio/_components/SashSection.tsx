import { useDictionary } from "@/lib/i18n/useDictionary";
import type { StyleOptions } from "@/types/pattern";
import { sashChoiceOf } from "../_features/sashChoiceOf";
import { SASH_CHOICES } from "../_features/sashChoices";
import { sashStyleOf } from "../_features/sashStyleOf";
import BeltLookSection from "./BeltLookSection";
import PanelSection from "./PanelSection";
import PillGroup from "./PillGroup";

type SashSectionProps = {
  style: StyleOptions;
  onChange: <K extends keyof StyleOptions>(key: K, value: StyleOptions[K]) => void;
  hint?: string;
};

/** A dress's or deel's belt: none, or a tie sash of one of three widths (D-70), how tight it is tied (D-96) and how it is worn (D-91). */
export default function SashSection({ style, onChange, hint }: SashSectionProps) {
  const t = useDictionary().studio.customize;
  return (
    <PanelSection title={t.sash}>
      <PillGroup
        value={sashChoiceOf(style)}
        onChange={(choice) => {
          const { hasSash, sashWidth } = sashStyleOf(choice);
          onChange("hasSash", hasSash);
          onChange("sashWidth", sashWidth);
        }}
        options={SASH_CHOICES.map((choice) => ({ value: choice, label: t.sashes[choice] }))}
      />
      {style.hasSash && (
        <div className="mt-3">
          <PillGroup
            label={t.sashFit}
            value={style.sashFit ?? "regular"}
            onChange={(fit) => onChange("sashFit", fit === "regular" ? undefined : fit)}
            options={(["snug", "regular", "loose"] as const).map((fit) => ({ value: fit, label: t.sashFits[fit] }))}
          />
        </div>
      )}
      {hint && <p className="mt-2 text-[13px] text-ink-3">{hint}</p>}
      <BeltLookSection />
    </PanelSection>
  );
}
