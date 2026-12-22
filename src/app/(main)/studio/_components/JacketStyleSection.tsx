import { useDictionary } from "@/lib/i18n/useDictionary";
import type { StyleOptions } from "@/types/pattern";
import PanelSection from "./PanelSection";
import PillGroup from "./PillGroup";
import TeePocketSection from "./TeePocketSection";

type JacketStyleSectionProps = {
  style: StyleOptions;
  onChange: <K extends keyof StyleOptions>(key: K, value: StyleOptions[K]) => void;
};

/** A jacket's own choices (D-60): its collar, how the front closes, rib at hem and cuffs (a bomber's), and a chest pocket. */
export default function JacketStyleSection({ style, onChange }: JacketStyleSectionProps) {
  const t = useDictionary().studio.customize;
  const collar = style.collar === "mandarin" || style.collar === "shirt" || style.collar === "hood" ? style.collar : "none";
  return (
    <>
      <PanelSection title={t.collar} hint={t.jacketHint}>
        <PillGroup
          value={collar}
          onChange={(value) => onChange("collar", value === "none" ? undefined : value)}
          options={(["none", "mandarin", "shirt", "hood"] as const).map((choice) => ({ value: choice, label: t.jacketCollars[choice] }))}
        />
      </PanelSection>
      <PanelSection title={t.closure}>
        <PillGroup
          value={style.closure ?? "buttons"}
          onChange={(value) => onChange("closure", value === "buttons" ? undefined : value)}
          options={(["buttons", "zip"] as const).map((closure) => ({ value: closure, label: t.jacketClosures[closure] }))}
        />
      </PanelSection>
      <PanelSection title={t.jacketRibs}>
        <PillGroup
          value={style.hasCuffs ? "rib" : "none"}
          onChange={(value) => onChange("hasCuffs", value === "rib")}
          options={(["none", "rib"] as const).map((rib) => ({ value: rib, label: t.jacketRibChoices[rib] }))}
        />
      </PanelSection>
      <TeePocketSection style={style} onChange={onChange} />
    </>
  );
}
