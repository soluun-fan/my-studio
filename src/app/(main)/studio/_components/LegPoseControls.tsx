import { useState } from "react";
import { LEG_POSE_RANGES } from "@/lib/mannequin/legPoseRanges";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { LegAngles, MannequinSettings } from "@/types/garment3d";
import { STANDING_LEGS } from "../_features/standingLegs";
import ArmAngleSlider from "./ArmAngleSlider";

type LegPoseControlsProps = { mannequin: MannequinSettings; onChange: (change: Partial<MannequinSettings>) => void };

const ANGLES = Object.keys(LEG_POSE_RANGES) as (keyof LegAngles)[];
const BUTTON = "w-full rounded-md border border-line-strong px-3 py-2 text-[13px] font-medium text-ink hover:bg-surface-2";

/** CLO's joint posing for a whole body's legs (plan E1): swing, spread and bend each leg, or both together. */
export default function LegPoseControls({ mannequin, onChange }: LegPoseControlsProps) {
  const t = useDictionary().legPosing;
  const [isMirrored, setIsMirrored] = useState(true);
  if (mannequin.kind !== "body") return <p className="text-[12px] text-ink-3">{t.needsBody}</p>;
  const pose = mannequin.legPose;
  if (!pose) return <button type="button" onClick={() => onChange({ legPose: STANDING_LEGS })} className={BUTTON}>{t.start}</button>;
  const setAngle = (side: "left" | "right", key: keyof LegAngles, value: number) => {
    const moved = { ...pose[side], [key]: value };
    onChange({ legPose: isMirrored ? { left: moved, right: moved } : { ...pose, [side]: moved } });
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
          {ANGLES.map((key) => <ArmAngleSlider key={key} label={t.angles[key]} value={pose[side][key]} {...LEG_POSE_RANGES[key]} onCommit={(value) => setAngle(side, key, value)} />)}
        </fieldset>
      ))}
      <button type="button" onClick={() => onChange({ legPose: undefined })} className={BUTTON}>{t.reset}</button>
    </div>
  );
}
