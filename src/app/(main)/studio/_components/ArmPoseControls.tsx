import { useState } from "react";
import { ARM_POSE_RANGES } from "@/lib/mannequin/armPoseRanges";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { ArmAngles, MannequinSettings } from "@/types/garment3d";
import ArmAngleSlider from "./ArmAngleSlider";

type ArmPoseControlsProps = { mannequin: MannequinSettings; onChange: (change: Partial<MannequinSettings>) => void };

/** Where a hand pose starts: the arms hanging a little out, as the relaxed pose holds them. */
const HANGING: ArmAngles = { raise: 20, swing: 0, elbow: 15 };
const ANGLES = Object.keys(ARM_POSE_RANGES) as (keyof ArmAngles)[];

/** CLO's joint posing for the arms: raise, swing and bend each arm, or both together. */
export default function ArmPoseControls({ mannequin, onChange }: ArmPoseControlsProps) {
  const t = useDictionary().posing;
  const [isMirrored, setIsMirrored] = useState(true);
  const hasArms = mannequin.kind === "body" || mannequin.display === "full";
  if (!hasArms) return <p className="text-[12px] text-ink-3">{t.needsArms}</p>;
  const pose = mannequin.armPose;
  if (!pose) {
    return (
      <button type="button" onClick={() => onChange({ armPose: { left: HANGING, right: HANGING } })} className="w-full rounded-md border border-line-strong px-3 py-2 text-[13px] font-medium text-ink hover:bg-surface-2">
        {t.start}
      </button>
    );
  }
  const setAngle = (side: "left" | "right", key: keyof ArmAngles, value: number) => {
    const moved = { ...pose[side], [key]: value };
    onChange({ armPose: isMirrored ? { left: moved, right: moved } : { ...pose, [side]: moved } });
  };
  return (
    <div className="space-y-4">
      <label className="flex items-center gap-2 text-[12px] text-ink-2">
        <input type="checkbox" checked={isMirrored} onChange={(event) => setIsMirrored(event.target.checked)} className="accent-[var(--accent)]" />
        {t.mirror}
      </label>
      {(isMirrored ? (["left"] as const) : (["left", "right"] as const)).map((side) => (
        <fieldset key={side} className="space-y-3">
          {!isMirrored && <legend className="mb-1 text-[11px] font-semibold tracking-[0.08em] text-ink-3 uppercase">{t[side]}</legend>}
          {ANGLES.map((key) => <ArmAngleSlider key={key} label={t.angles[key]} value={pose[side][key]} {...ARM_POSE_RANGES[key]} onCommit={(value) => setAngle(side, key, value)} />)}
        </fieldset>
      ))}
      <button type="button" onClick={() => onChange({ armPose: undefined })} className="w-full rounded-md border border-line-strong px-3 py-2 text-[13px] font-medium text-ink hover:bg-surface-2">
        {t.reset}
      </button>
    </div>
  );
}
