import type { Dispatch, SetStateAction } from "react";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { MannequinSettings } from "@/types/garment3d";
import type { BodyProfile, GarmentSpec } from "@/types/pattern";
import MeasureDialog from "./MeasureDialog";

type StudioMeasureDialogProps = {
  body: { profile: BodyProfile | null; save: (profile: BodyProfile) => void; skip: () => void };
  spec: GarmentSpec; setSpec: Dispatch<SetStateAction<GarmentSpec>>;
  mannequin: MannequinSettings; changeMannequin: (change: Partial<MannequinSettings>) => void;
};

/** "Who it's for": the measurement dialog, measuring the avatar and taking the lengths the garment asks for. */
export default function StudioMeasureDialog({ body, spec, setSpec, mannequin, changeMannequin }: StudioMeasureDialogProps) {
  return (
    <MeasureDialog
      profile={body.profile}
      measurements={{ ...spec.measurements, ...(mannequin.girths && { chest: mannequin.girths.bust, waist: mannequin.girths.waist, hip: mannequin.girths.hip }) }}
      onFinish={({ profile, measurements: { chest, waist, hip, length, sleeve } }) => {
        // The body measured is the avatar's; the garment's size is its own (Size tab), so it takes only the lengths asked
        // for: a tee's length and sleeve, other garments keep theirs.
        changeMannequin({ girths: { bust: chest, waist, hip }, ...(profile.wearer && { gender: profile.wearer === "woman" ? "female" : "male" }) });
        setSpec((current) => (garmentKind(current) === "tee" ? { ...current, measurements: { ...current.measurements, length, sleeve } } : current));
        body.save(profile);
      }}
      onSkip={body.skip}
    />
  );
}
