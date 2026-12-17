import { RotateCcw } from "lucide-react";
import { useId } from "react";
import { AVATAR_DETAIL_RANGES } from "@/lib/body/avatarDetailRanges";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { AvatarDetail, AvatarGirths, MannequinLook, MannequinSettings } from "@/types/garment3d";
import type { GarmentSpec } from "@/types/pattern";
import { useAvatarMeasures } from "../_features/useAvatarMeasures";
import ArmPoseControls from "./ArmPoseControls";
import LegPoseControls from "./LegPoseControls";
import AvatarBodyControls from "./AvatarBodyControls";
import AvatarDetailSlider from "./AvatarDetailSlider";
import MannequinDisplayControls from "./MannequinDisplayControls";
import PanelSection from "./PanelSection";
import PropertyRangeField from "./PropertyRangeField";

type AvatarPanelProps = {
  /** The garment on it: it decides only how far down a dress form reaches, and that trousers need a whole body. */
  spec: GarmentSpec;
  needsLegs: boolean;
  mannequin: MannequinSettings;
  girths: AvatarGirths;
  look: MannequinLook;
  onChange: (change: Partial<MannequinSettings>) => void;
  onLook: (look: MannequinLook) => void;
  onReset: () => void;
};

/**
 * The avatar editor, as CLO's: what the mannequin is and how it stands, its own height and girths, and detail measurements in cm that
 * follow the body's usual shape until set. Never touches the pattern.
 */
export default function AvatarPanel({ spec, needsLegs, mannequin, girths, look, onChange, onLook, onReset }: AvatarPanelProps) {
  const id = useId();
  const { avatar: t, posing, legPosing } = useDictionary();
  const reading = useAvatarMeasures(spec, mannequin);
  const isBody = needsLegs || mannequin.kind === "body";
  const details = (Object.keys(AVATAR_DETAIL_RANGES) as AvatarDetail[]).filter((key) => isBody || !AVATAR_DETAIL_RANGES[key].isBodyOnly);
  const setDetail = (key: AvatarDetail, value: number | undefined) => onChange({ details: { ...mannequin.details, [key]: value } });
  return (
    <>
      <PanelSection title={t.title} hint={t.hint}>
        <MannequinDisplayControls needsLegs={needsLegs} mannequin={mannequin} look={look} onChange={onChange} onLook={onLook} />
        <div className="mt-4"><PropertyRangeField label={t.friction} hint={t.frictionHint} value={mannequin.friction ?? 1} min={0.25} max={3} step={0.05} unit="×" isEdited={mannequin.friction !== undefined}
          onChange={(friction) => onChange({ friction: friction === 1 ? undefined : friction })} /></div>
      </PanelSection>
      <PanelSection title={posing.title} hint={posing.hint}>
        <ArmPoseControls mannequin={mannequin} onChange={onChange} />
      </PanelSection>
      <PanelSection title={legPosing.title} hint={legPosing.hint}><LegPoseControls mannequin={mannequin} onChange={onChange} /></PanelSection>
      <PanelSection title={t.body} hint={t.bodyHint}>
        <AvatarBodyControls mannequin={mannequin} girths={girths} isBody={isBody} reading={reading} onChange={onChange} />
      </PanelSection>
      <PanelSection title={t.details} hint={t.detailsHint}>
        <div className="space-y-5">
          {details.map((key) => (
            <AvatarDetailSlider
              key={key}
              id={`${id}-${key}`}
              label={t.detailNames[key]}
              {...AVATAR_DETAIL_RANGES[key]}
              pinned={mannequin.details?.[key]}
              measured={reading.measures?.[key]}
              isCurrent={reading.isCurrent}
              onChange={(value) => setDetail(key, value)}
            />
          ))}
        </div>
        <button type="button" onClick={onReset} className="mt-4 flex w-full items-center justify-center gap-2 rounded-md border border-line-strong px-3 py-2 text-[13px] font-medium text-ink hover:bg-surface-2">
          <RotateCcw className="size-4 text-ink-2" aria-hidden />
          {t.reset}
        </button>
      </PanelSection>
    </>
  );
}
