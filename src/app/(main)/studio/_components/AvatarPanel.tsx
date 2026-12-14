import { RotateCcw } from "lucide-react";
import { useId } from "react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { AvatarDial, AvatarGirths, MannequinLook, MannequinSettings } from "@/types/garment3d";
import AvatarBodyControls from "./AvatarBodyControls";
import AvatarDialSlider from "./AvatarDialSlider";
import MannequinDisplayControls from "./MannequinDisplayControls";
import PanelSection from "./PanelSection";

type AvatarPanelProps = {
  /** Trousers only go on a whole body, whatever was picked. */
  needsLegs: boolean;
  mannequin: MannequinSettings;
  girths: AvatarGirths;
  look: MannequinLook;
  onChange: (change: Partial<MannequinSettings>) => void;
  onLook: (look: MannequinLook) => void;
  onReset: () => void;
};

const DIALS: AvatarDial[] = ["shoulders", "cup", "torsoLength", "armLength", "legLength", "neck", "seat"];
/** Dials a dress form has no use for: it is cut at the hips and its arms are a form's own. */
const BODY_ONLY: AvatarDial[] = ["armLength", "legLength"];

/** The avatar editor: what the mannequin is and how it stands, its own measurements and its proportions. Never touches the pattern. */
export default function AvatarPanel({ needsLegs, mannequin, girths, look, onChange, onLook, onReset }: AvatarPanelProps) {
  const id = useId();
  const { avatar: t } = useDictionary();
  const isBody = needsLegs || mannequin.kind === "body";
  const dials = DIALS.filter((dial) => (dial !== "cup" || mannequin.gender === "female") && (isBody || !BODY_ONLY.includes(dial)));
  const setDial = (dial: AvatarDial, value: number) => onChange({ dials: { ...mannequin.dials, [dial]: value } });
  return (
    <>
      <PanelSection title={t.title} hint={t.hint}>
        <MannequinDisplayControls needsLegs={needsLegs} mannequin={mannequin} look={look} onChange={onChange} onLook={onLook} />
      </PanelSection>
      <PanelSection title={t.body} hint={t.bodyHint}>
        <AvatarBodyControls mannequin={mannequin} girths={girths} isBody={isBody} onChange={onChange} />
      </PanelSection>
      <PanelSection title={t.proportions} hint={t.proportionsHint}>
        <div className="space-y-4">
          {dials.map((dial) => (
            <AvatarDialSlider key={dial} id={`${id}-${dial}`} label={t.dials[dial]} value={mannequin.dials?.[dial] ?? 0} less={t.less} more={t.more} usual={t.usual} onChange={(value) => setDial(dial, value)} />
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
