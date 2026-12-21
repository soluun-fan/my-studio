import { useDictionary } from "@/lib/i18n/useDictionary";
import type { StyleOptions } from "@/types/pattern";
import PanelSection from "./PanelSection";
import PillGroup from "./PillGroup";

type DeelStyleSectionProps = {
  style: StyleOptions;
  onChange: <K extends keyof StyleOptions>(key: K, value: StyleOptions[K]) => void;
};

/** A deel's own choices: its sleeve end plain or with the цомбон cuff (DT11 p.99, D-66). */
export default function DeelStyleSection({ style, onChange }: DeelStyleSectionProps) {
  const t = useDictionary().studio.customize;
  return (
    <PanelSection title={t.deelCuff}>
      <PillGroup
        value={style.deelCuff ?? "none"}
        onChange={(value) => onChange("deelCuff", value === "pointed" ? "pointed" : undefined)}
        options={(["none", "pointed"] as const).map((cuff) => ({ value: cuff, label: t.deelCuffs[cuff] }))}
      />
      <p className="mt-2 text-[13px] text-ink-3">{t.deelCuffHint}</p>
    </PanelSection>
  );
}
