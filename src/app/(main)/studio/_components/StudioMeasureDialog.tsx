import type { Dispatch, SetStateAction } from "react";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { MannequinSettings } from "@/types/garment3d";
import type { BodyProfile, GarmentSpec } from "@/types/pattern";
import { KIND_MEASURE_QUESTIONS } from "@/lib/pattern/kindMeasureQuestions";
import { measurementOf } from "@/lib/pattern/measurementOf";
import MeasureDialog from "./MeasureDialog";

type StudioMeasureDialogProps = {
  body: { profile: BodyProfile | null; save: (profile: BodyProfile) => void; skip: () => void };
  spec: GarmentSpec; setSpec: Dispatch<SetStateAction<GarmentSpec>>;
  mannequin: MannequinSettings; changeMannequin: (change: Partial<MannequinSettings>) => void;
};

/** "Who it's for": the measurement dialog, measuring the avatar and taking the lengths the garment asks for (D-105: its own, by kind). */
export default function StudioMeasureDialog({ body, spec, setSpec, mannequin, changeMannequin }: StudioMeasureDialogProps) {
  const kind = garmentKind(spec), asked = KIND_MEASURE_QUESTIONS[kind].garment;
  // An unmeasured хантааз shoulder starts at the chart's width for the garment's bust (D-106).
  const shown = asked.includes("shoulder") ? { ...spec.measurements, shoulder: measurementOf(spec.measurements, "shoulder") } : spec.measurements;
  return (
    <MeasureDialog
      profile={body.profile}
      kind={kind}
      measurements={{ ...shown, ...(mannequin.girths && { chest: mannequin.girths.bust, waist: mannequin.girths.waist, hip: mannequin.girths.hip }) }}
      onFinish={({ profile, measurements }) => {
        const { chest, waist, hip } = measurements;
        // The body measured is the avatar's; the garment's size is its own (Size tab), so it takes only its own measurements asked
        // for (a хантааз its shoulder width and length; never a sleeve it does not have). A shoulder left at the chart's stays unmeasured.
        changeMannequin({ girths: { bust: chest, waist, hip }, ...(profile.wearer && { gender: profile.wearer === "woman" ? "female" : "male" }) });
        const changed = asked.filter((key) => measurements[key] !== shown[key]);
        if (changed.length > 0) setSpec((current) => ({ ...current, measurements: { ...current.measurements, ...Object.fromEntries(changed.map((key) => [key, measurements[key]])) } }));
        body.save(profile);
      }}
      onSkip={body.skip}
    />
  );
}
