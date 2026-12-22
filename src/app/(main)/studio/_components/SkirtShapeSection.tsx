import { useDictionary } from "@/lib/i18n/useDictionary";
import type { StyleOptions } from "@/types/pattern";
import PanelSection from "./PanelSection";
import PillGroup from "./PillGroup";

type SkirtShapeSectionProps = {
  style: StyleOptions;
  onChange: <K extends keyof StyleOptions>(key: K, value: StyleOptions[K]) => void;
};

/** A skirt's shape under its band (D-81): as drafted (the fit sets pencil or A-line), half circle or gathered (the full circle is offered on a dress only: as a separate skirt it still drapes through itself). */
export default function SkirtShapeSection({ style, onChange }: SkirtShapeSectionProps) {
  const t = useDictionary().studio.customize;
  return (
    <PanelSection title={t.skirt}>
      <PillGroup
        value={style.skirt ?? "straight"}
        onChange={(value) => onChange("skirt", value === "straight" ? undefined : value)}
        options={(["straight", "flared", "gathered"] as const).map((skirt) => ({ value: skirt, label: t.skirts[skirt] }))}
      />
      <p className="mt-2 text-[13px] text-ink-3">{t.skirtHint}</p>
    </PanelSection>
  );
}
