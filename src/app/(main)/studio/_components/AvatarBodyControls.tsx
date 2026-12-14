import { useId } from "react";
import { AVATAR, BODY_HEIGHT_CM, UPPER_ARM_CM } from "@/lib/constants";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { AvatarGirths, MannequinSettings } from "@/types/garment3d";
import MeasurementSlider from "./MeasurementSlider";

type AvatarBodyControlsProps = { mannequin: MannequinSettings; girths: AvatarGirths; isBody: boolean; onChange: (change: Partial<MannequinSettings>) => void };

/** A body without a height of its own is about this tall (cm), as the neck point puts it. */
const USUAL_HEIGHT = 170;
const ARMS = Array.from({ length: (UPPER_ARM_CM.max - UPPER_ARM_CM.min) / UPPER_ARM_CM.step + 1 }, (_, k) => UPPER_ARM_CM.min + k * UPPER_ARM_CM.step);
const GIRTHS = ["bust", "waist", "hip"] as const;
const select = "w-full rounded-md border border-line-strong bg-surface-2 px-3 py-2 text-[13px] text-ink outline-none focus-visible:ring-2 focus-visible:ring-accent";

/** The avatar's own measurements: height and upper arm (a whole body only; a dress form stands on its stand), bust or chest, waist and hip. */
export default function AvatarBodyControls({ mannequin, girths, isBody, onChange }: AvatarBodyControlsProps) {
  const id = useId();
  const { avatar: t, studio } = useDictionary();
  const { unit, decrease, increase } = studio.measure;
  const slider = { decreaseLabel: decrease, increaseLabel: increase, unit };
  return (
    <div className="space-y-5">
      {isBody && (
        <MeasurementSlider id={`${id}-height`} label={t.height} value={mannequin.height ?? USUAL_HEIGHT} min={BODY_HEIGHT_CM.min} max={BODY_HEIGHT_CM.max} {...slider} onChange={(height) => onChange({ height })} />
      )}
      {GIRTHS.map((key) => (
        <MeasurementSlider
          key={key}
          id={`${id}-${key}`}
          label={key === "bust" && mannequin.gender === "male" ? t.girths.chest : t.girths[key]}
          value={girths[key]}
          min={AVATAR[key].min}
          max={AVATAR[key].max}
          {...slider}
          onChange={(value) => onChange({ girths: { ...girths, [key]: value } })}
        />
      ))}
      {isBody && <div className="space-y-1.5">
        <label htmlFor={`${id}-arm`} className="block text-[13px] font-semibold text-ink">{studio.mannequin.upperArm}</label>
        <select id={`${id}-arm`} value={mannequin.upperArm ?? ""} onChange={(event) => onChange({ upperArm: event.target.value ? Number(event.target.value) : undefined })} className={select}>
          <option value="">{studio.mannequin.usualUpperArm}</option>
          {ARMS.map((girth) => <option key={girth} value={girth}>{`${girth} ${unit}`}</option>)}
        </select>
      </div>}
    </div>
  );
}
