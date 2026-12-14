import { useId } from "react";
import { AVATAR, BODY_HEIGHT_CM } from "@/lib/constants";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { AvatarGirths, AvatarMeasures, MannequinSettings } from "@/types/garment3d";
import AvatarDetailSlider from "./AvatarDetailSlider";
import MeasurementSlider from "./MeasurementSlider";

type AvatarBodyControlsProps = {
  mannequin: MannequinSettings;
  girths: AvatarGirths;
  isBody: boolean;
  reading: { measures: AvatarMeasures | null; isCurrent: boolean };
  onChange: (change: Partial<MannequinSettings>) => void;
};

const GIRTHS = ["bust", "waist", "hip"] as const;

/** The avatar's own size: height (a whole body only; a dress form stands on its stand), then bust or chest, waist and hip. */
export default function AvatarBodyControls({ mannequin, girths, isBody, reading, onChange }: AvatarBodyControlsProps) {
  const id = useId();
  const { avatar: t, studio } = useDictionary();
  const { unit, decrease, increase } = studio.measure;
  return (
    <div className="space-y-5">
      {isBody && (
        <AvatarDetailSlider id={`${id}-height`} label={t.height} {...BODY_HEIGHT_CM} pinned={mannequin.height} measured={reading.measures?.height} isCurrent={reading.isCurrent} onChange={(height) => onChange({ height })} />
      )}
      {GIRTHS.map((key) => (
        <MeasurementSlider
          key={key}
          id={`${id}-${key}`}
          label={key === "bust" && mannequin.gender === "male" ? t.girths.chest : t.girths[key]}
          value={girths[key]}
          min={AVATAR[key].min}
          max={AVATAR[key].max}
          decreaseLabel={decrease}
          increaseLabel={increase}
          unit={unit}
          onChange={(value) => onChange({ girths: { ...girths, [key]: value } })}
        />
      ))}
    </div>
  );
}
