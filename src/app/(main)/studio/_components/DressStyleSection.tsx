import { useDictionary } from "@/lib/i18n/useDictionary";
import type { StyleOptions } from "@/types/pattern";
import PanelSection from "./PanelSection";
import PillGroup from "./PillGroup";
import SashSection from "./SashSection";

type DressStyleSectionProps = {
  style: StyleOptions;
  onChange: <K extends keyof StyleOptions>(key: K, value: StyleOptions[K]) => void;
};

/** A dress's own choices: the skirt sewn on at the waist (or none, one piece to the hem) and a tie sash over the waist. */
export default function DressStyleSection({ style, onChange }: DressStyleSectionProps) {
  const t = useDictionary().studio.customize;
  return (
    <>
      <PanelSection title={t.skirt}>
        <PillGroup
          value={style.skirt ?? "straight"}
          onChange={(value) => onChange("skirt", value)}
          options={(["straight", "flared", "gathered"] as const).map((skirt) => ({ value: skirt, label: t.skirts[skirt] }))}
        />
      </PanelSection>
      <SashSection style={style} onChange={onChange} hint={t.dressHint} />
    </>
  );
}
