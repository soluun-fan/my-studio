import { useId } from "react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { MannequinDisplay, MannequinPose } from "@/types/garment3d";

type MannequinDisplayControlsProps = {
  display: MannequinDisplay;
  pose: MannequinPose;
  onDisplay: (value: MannequinDisplay) => void;
  onPose: (value: MannequinPose) => void;
};

export default function MannequinDisplayControls({ display, pose, onDisplay, onPose }: MannequinDisplayControlsProps) {
  const id = useId();
  const text = useDictionary().studio.mannequin;
  return (
    <div className="space-y-3">
      <label htmlFor={`${id}-display`} className="block text-[12px] text-ink-2">{text.display}</label>
      <select id={`${id}-display`} value={display} onChange={(event) => onDisplay(event.target.value as MannequinDisplay)}
        className="w-full rounded-md border border-line-strong bg-surface-2 px-3 py-2 text-[13px] text-ink outline-none focus-visible:ring-2 focus-visible:ring-accent">
        <option value="shoulders">{text.shouldersOnly}</option>
        <option value="full">{text.fullArms}</option>
        <option value="none">{text.noShoulders}</option>
      </select>
      {display === "full" && <>
        <label htmlFor={`${id}-pose`} className="block text-[12px] text-ink-2">{text.pose}</label>
        <select id={`${id}-pose`} value={pose} onChange={(event) => onPose(event.target.value as MannequinPose)}
          className="w-full rounded-md border border-line-strong bg-surface-2 px-3 py-2 text-[13px] text-ink outline-none focus-visible:ring-2 focus-visible:ring-accent">
          <option value="relaxed">{text.relaxed}</option>
          <option value="hands_on_hips">{text.handsOnHips}</option>
          <option value="crossed">{text.crossed}</option>
        </select>
      </>}
    </div>
  );
}
