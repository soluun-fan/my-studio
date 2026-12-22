import { useDictionary } from "@/lib/i18n/useDictionary";
import type { StyleOptions } from "@/types/pattern";
import PanelSection from "./PanelSection";
import PillGroup from "./PillGroup";

type PantsLegSectionProps = {
  style: StyleOptions;
  onChange: <K extends keyof StyleOptions>(key: K, value: StyleOptions[K]) => void;
};

/** A trouser leg's line to the hem: as drafted, wide or tapered (photo plan E1, D-56), or flared below the knee (D-81). */
export default function PantsLegSection({ style, onChange }: PantsLegSectionProps) {
  const t = useDictionary().studio.customize;
  return (
    <PanelSection title={t.legShape}>
      <PillGroup
        value={style.legShape ?? "straight"}
        onChange={(value) => onChange("legShape", value === "straight" ? undefined : value)}
        options={(["straight", "wide", "tapered", "flared"] as const).map((leg) => ({ value: leg, label: t.legShapes[leg] }))}
      />
      <p className="mt-2 text-[13px] text-ink-3">{t.legHint}</p>
    </PanelSection>
  );
}
