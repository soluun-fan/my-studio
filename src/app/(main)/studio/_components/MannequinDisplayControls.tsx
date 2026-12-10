import { useId } from "react";
import { BODY_HEIGHT_CM, UPPER_ARM_CM } from "@/lib/constants";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { MannequinDisplay, MannequinGender, MannequinKind, MannequinLook, MannequinPose, MannequinSettings } from "@/types/garment3d";
import PillGroup from "./PillGroup";

type MannequinDisplayControlsProps = { /** Trousers only go on a whole body, whatever was picked. */ needsLegs: boolean; mannequin: MannequinSettings; look: MannequinLook; onChange: (change: Partial<MannequinSettings>) => void; onLook: (look: MannequinLook) => void };

const LOOKS: MannequinLook[] = ["sculpted", "shop", "chrome", "natural"];
const steps = ({ min, max, step }: { min: number; max: number; step: number }) => Array.from({ length: (max - min) / step + 1 }, (_, k) => min + k * step);
const ARMS = steps(UPPER_ARM_CM);
const HEIGHTS = steps(BODY_HEIGHT_CM);

const select = "w-full rounded-md border border-line-strong bg-surface-2 px-3 py-2 text-[13px] text-ink outline-none focus-visible:ring-2 focus-visible:ring-accent";
const label = "block text-[12px] text-ink-2";

/** Mannequin type (dress form or whole body), a body's look, its figure and height, what is shown and the pose (a whole body can also walk). */
export default function MannequinDisplayControls({ needsLegs, mannequin, look, onChange, onLook }: MannequinDisplayControlsProps) {
  const id = useId();
  const { mannequin: text, measure: { unit } } = useDictionary().studio;
  const isBody = needsLegs || mannequin.kind === "body";
  const hasArms = isBody ? mannequin.display !== "none" : mannequin.display === "full";
  return (
    <div className="space-y-3">
      <label htmlFor={`${id}-kind`} className={label}>{text.kind}</label>
      <select id={`${id}-kind`} value={isBody ? "body" : "form"} disabled={needsLegs} onChange={(event) => onChange({ kind: event.target.value as MannequinKind })} className={`${select} disabled:opacity-60`}>
        <option value="form">{text.dressForm}</option>
        <option value="body">{text.anatomy}</option>
      </select>
      {needsLegs && <p className="text-[12px] text-ink-3">{text.needsLegs}</p>}
      {isBody && mannequin.display !== "none" && <PillGroup label={text.look} value={look} onChange={onLook} options={LOOKS.map((value) => ({ value, label: text.looks[value] }))} />}
      <label htmlFor={`${id}-gender`} className={label}>{text.gender}</label>
      <select id={`${id}-gender`} value={mannequin.gender} onChange={(event) => onChange({ gender: event.target.value as MannequinGender })} className={select}>
        <option value="female">{text.female}</option>
        <option value="male">{text.male}</option>
      </select>
      {isBody && <>
        <label htmlFor={`${id}-height`} className={label}>{text.height}</label>
        <select id={`${id}-height`} value={mannequin.height ?? ""} onChange={(event) => onChange({ height: event.target.value ? Number(event.target.value) : undefined })} className={select}>
          <option value="">{text.usualHeight}</option>
          {HEIGHTS.map((height) => <option key={height} value={height}>{`${height} ${unit}`}</option>)}
        </select>
        <label htmlFor={`${id}-arm`} className={label}>{text.upperArm}</label>
        <select id={`${id}-arm`} value={mannequin.upperArm ?? ""} onChange={(event) => onChange({ upperArm: event.target.value ? Number(event.target.value) : undefined })} className={select}>
          <option value="">{text.usualUpperArm}</option>
          {ARMS.map((girth) => <option key={girth} value={girth}>{`${girth} ${unit}`}</option>)}
        </select>
      </>}
      <label htmlFor={`${id}-display`} className={label}>{text.display}</label>
      <select id={`${id}-display`} value={isBody && mannequin.display !== "none" ? "full" : mannequin.display} onChange={(event) => onChange({ display: event.target.value as MannequinDisplay })} className={select}>
        {isBody ? <option value="full">{text.wholeBody}</option> : <>
          <option value="shoulders">{text.withUpperArms}</option>
          <option value="torso">{text.torsoOnly}</option>
          <option value="full">{text.fullArms}</option>
        </>}
        <option value="none">{text.noShoulders}</option>
      </select>
      {hasArms && <>
        <label htmlFor={`${id}-pose`} className={label}>{text.pose}</label>
        <select id={`${id}-pose`} value={mannequin.pose} onChange={(event) => onChange({ pose: event.target.value as MannequinPose })} className={select}>
          <option value="relaxed">{text.relaxed}</option>
          <option value="a_pose">{text.aPose}</option>
          <option value="hands_on_hips">{text.handsOnHips}</option>
          <option value="crossed">{text.crossed}</option>
          {isBody && <option value="walking">{text.walking}</option>}
        </select>
      </>}
    </div>
  );
}
