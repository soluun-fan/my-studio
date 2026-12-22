import { useDictionary } from "@/lib/i18n/useDictionary";
import { SLEEVE_STYLES } from "@/lib/pattern/sleeveStyles";
import type { GarmentKind, StyleOptions } from "@/types/pattern";
import PanelSection from "./PanelSection";
import PartsTray from "./PartsTray";
import PillGroup from "./PillGroup";
import DeelStyleSection from "./DeelStyleSection";
import DressStyleSection from "./DressStyleSection";
import JacketStyleSection from "./JacketStyleSection";
import PantsLegSection from "./PantsLegSection";
import SkirtShapeSection from "./SkirtShapeSection";
import TeeHemSection from "./TeeHemSection";
import TeePocketSection from "./TeePocketSection";

const TEE_NECKLINES = ["crew", "vneck"] as const;
const DRESS_NECKLINES = ["crew", "vneck", "scoop", "square", "boat", "offShoulder"] as const;

type CustomizePanelProps = {
  kind: GarmentKind;
  style: StyleOptions;
  onChange: <K extends keyof StyleOptions>(key: K, value: StyleOptions[K]) => void;
};

export default function CustomizePanel({ kind, style, onChange }: CustomizePanelProps) {
  const { customize: t, fitNames, necklineNames, measure } = useDictionary().studio;

  return (
    <>
      <PanelSection title={t.fit}>
        <PillGroup
          value={style.fit}
          onChange={(value) => onChange("fit", value)}
          options={(["slim", "regular", "oversized"] as const).map((fit) => ({ value: fit, label: fitNames[fit] }))}
        />
      </PanelSection>
      {kind === "tee" && (
        <PanelSection title={t.collar} hint={t.collarHint}>
          <PillGroup
            value={style.collar ?? "none"}
            onChange={(value) => onChange("collar", value === "none" ? undefined : value)}
            options={(["none", "henley", "polo", "mandarin", "shirt", "hood"] as const).map((collar) => ({ value: collar, label: t.collars[collar] }))}
          />
        </PanelSection>
      )}
      {kind === "tee" && style.collar && style.collar !== "hood" && (
        <PanelSection title={t.closure}>
          <PillGroup
            value={style.closure ?? "buttons"}
            onChange={(value) => onChange("closure", value === "buttons" ? undefined : value)}
            options={(["buttons", "zip"] as const).map((closure) => ({ value: closure, label: t.closures[closure] }))}
          />
        </PanelSection>
      )}
      {(kind === "dress" || (kind === "tee" && !style.collar)) && (
        <PanelSection title={t.neckline}>
          <PillGroup
            value={style.neckline}
            onChange={(value) => onChange("neckline", value)}
            options={(kind === "dress" ? DRESS_NECKLINES : TEE_NECKLINES).map((neck) => ({ value: neck, label: necklineNames[neck] }))}
          />
        </PanelSection>
      )}
      {kind === "tee" && (
        <PanelSection title={t.sleeveStyle}>
          <PillGroup
            value={style.sleeveStyle ?? "setIn"}
            onChange={(value) => onChange("sleeveStyle", value)}
            options={SLEEVE_STYLES.map((sleeve) => ({ value: sleeve, label: t.sleeveStyles[sleeve] }))}
          />
          {/* A bell hangs open and a bishop is always gathered into its cuffs: only the others choose. */}
          {style.sleeveStyle !== "bell" && style.sleeveStyle !== "bishop" && <div className="mt-3">
            <PillGroup
              label={t.cuffs}
              value={style.hasCuffs ? "rib" : "none"}
              onChange={(value) => onChange("hasCuffs", value === "rib")}
              options={(["none", "rib"] as const).map((cuff) => ({ value: cuff, label: t.cuffChoices[cuff] }))}
            />
          </div>}
        </PanelSection>
      )}
      {kind === "dress" && <DressStyleSection style={style} onChange={onChange} />}
      {kind === "deel" && <DeelStyleSection style={style} onChange={onChange} />}
      {kind === "tee" && <TeeHemSection style={style} onChange={onChange} />}
      {kind === "tee" && <TeePocketSection style={style} onChange={onChange} />}
      {kind === "jacket" && <JacketStyleSection style={style} onChange={onChange} />}
      {kind === "pants" && <PantsLegSection style={style} onChange={onChange} />}
      {kind === "skirt" && <SkirtShapeSection style={style} onChange={onChange} />}
      <PanelSection title={t.seamAllowance}>
        <PillGroup
          value={style.seamAllowance}
          onChange={(value) => onChange("seamAllowance", value)}
          options={[
            { value: 1, label: `1.0 ${measure.unit}` },
            { value: 1.5, label: `1.5 ${measure.unit}` },
          ]}
        />
      </PanelSection>
      {/* Added parts after the garment's own choices: a newcomer picks the fit and details first. */}
      <PartsTray />
    </>
  );
}
