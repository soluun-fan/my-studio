import { FORM_FRICTION } from "@/lib/drape/formFriction";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { FabricPreset, FabricTuning } from "@/types/fabric";
import PropertyRangeField from "./PropertyRangeField";

type ContactKey = "friction" | "kineticFriction" | "bucklingRatio";
type FabricContactSectionProps = { preset: FabricPreset; tuning?: FabricTuning; onChange: (key: ContactKey, value: number) => void };

/** As `fabricTuningSchema` allows: friction μ 0.05 … 1.5, buckling ratio 0.05 … 1 (1 = folds keep all their stiffness). */
const FRICTION = { min: 0.05, max: 1.5, step: 0.05 }, BUCKLING = { min: 0.05, max: 1, step: 0.05 };

/**
 * The fabric's friction on the avatar (plan J4: static holds it still, kinetic slows it once it slides; absent, the solver's
 * long-standing value) and its buckling ratio (J3: the share of bending stiffness a fold keeps once it has buckled; 1, never).
 */
export default function FabricContactSection({ preset, tuning, onChange }: FabricContactSectionProps) {
  const p = useDictionary().properties;
  const friction = tuning?.friction ?? preset.friction ?? FORM_FRICTION.body;
  const kinetic = Math.min(friction, tuning?.kineticFriction ?? preset.kineticFriction ?? friction);
  return (
    <div className="space-y-3">
      <PropertyRangeField label={p.friction} value={friction} {...FRICTION} isEdited={tuning?.friction !== undefined} onChange={(value) => onChange("friction", value)} />
      <PropertyRangeField label={p.kineticFriction} value={kinetic} {...FRICTION} isEdited={tuning?.kineticFriction !== undefined} onChange={(value) => onChange("kineticFriction", value)} />
      <PropertyRangeField label={p.bucklingRatio} value={tuning?.bucklingRatio ?? preset.bucklingRatio ?? 1} {...BUCKLING} isEdited={tuning?.bucklingRatio !== undefined} onChange={(value) => onChange("bucklingRatio", value)} />
      <p className="text-[11px] leading-relaxed text-ink-3">{p.frictionHint}</p>
    </div>
  );
}
