import { useDictionary } from "@/lib/i18n/useDictionary";
import type { StyleOptions } from "@/types/pattern";
import PanelSection from "./PanelSection";
import PillGroup from "./PillGroup";
import SashSection from "./SashSection";

type DressStyleSectionProps = {
  style: StyleOptions;
  onChange: <K extends keyof StyleOptions>(key: K, value: StyleOptions[K]) => void;
};

/**
 * A dress's own choices: sleeves (D-57; none on an off-the-shoulder top), the skirt sewn on at the waist (or none, one piece to
 * the hem) and a tie sash over the waist.
 */
export default function DressStyleSection({ style, onChange }: DressStyleSectionProps) {
  const t = useDictionary().studio.customize;
  return (
    <>
      {style.neckline !== "offShoulder" && (
        <PanelSection title={t.dressSleeve}>
          <PillGroup
            value={style.dressSleeve ?? "none"}
            onChange={(value) => onChange("dressSleeve", value)}
            options={(["none", "short", "threeQuarter", "long"] as const).map((sleeve) => ({ value: sleeve, label: t.dressSleeves[sleeve] }))}
          />
        </PanelSection>
      )}
      <PanelSection title={t.skirt}>
        <PillGroup
          value={style.skirt ?? "straight"}
          onChange={(value) => onChange("skirt", value)}
          options={(["straight", "flared", "circle", "gathered"] as const).map((skirt) => ({ value: skirt, label: t.skirts[skirt] }))}
        />
      </PanelSection>
      <SashSection style={style} onChange={onChange} hint={t.dressHint} />
    </>
  );
}
