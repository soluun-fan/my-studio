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

/** A dress's or deel's belt: none, or a tie sash of one of three widths (D-70), and how it is worn (D-91). */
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
      {hint && <p className="mt-2 text-[13px] text-ink-3">{hint}</p>}
      <BeltLookSection />
    </PanelSection>
  );
}
