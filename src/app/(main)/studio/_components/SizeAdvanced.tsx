"use client";

import { Ruler, Table2 } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { FabricDye } from "@/types/fabric";
import type { AvatarGirths, MannequinSettings } from "@/types/garment3d";
import type { GarmentSpec } from "@/types/pattern";
import { libraryEntries } from "../_features/libraryEntries";
import type { LibraryItem } from "../_features/libraryItemSchema";
import { useCommandStates } from "../_features/useCommandStates";
import { useCommandStore } from "../_features/useCommandStore";
import AdvancedToggle from "./AdvancedToggle";
import AvatarPanel from "./AvatarPanel";
import LibraryCard from "./LibraryCard";
import PanelSection from "./PanelSection";
import StepAdvanced from "./StepAdvanced";

type SizeAdvancedProps = {
  spec: GarmentSpec; needsLegs: boolean; mannequin: MannequinSettings; girths: AvatarGirths; dye: FabricDye;
  onMannequin: (change: Partial<MannequinSettings>) => void; onResetAvatar: () => void;
  onLoad: (item: LibraryItem) => void;
};

/**
 * The Size step's «Нарийвчилсан» (D-102): the 3D window's fit tools (tape measure, ease table), inches, the ready figures
 * (Pro's Library) and the avatar's own size (Pro's Avatar tab). None of them changes the pattern.
 */
export default function SizeAdvanced({ spec, needsLegs, mannequin, girths, dye, onMannequin, onResetAvatar, onLoad }: SizeAdvancedProps) {
  const t = useDictionary(), s = t.steps, m = s.more;
  const states = useCommandStates(), store = useCommandStore();
  const figures = libraryEntries("avatars", { spec, mannequin, colour: dye.hex, recent: [] }, t);
  return (
    <StepAdvanced title={s.advanced} hint={s.advancedHints.size}>
      <PanelSection title={m.fitTools}>
        <AdvancedToggle icon={Ruler} label={m.tape} hint={m.tapeHint} isOn={Boolean(states["garment.measure"]?.isChecked)} disabled={!states["garment.measure"]?.isEnabled} onClick={() => store.run("garment.measure")} />
        <AdvancedToggle icon={Table2} label={m.ease} hint={m.easeHint} disabled={!states["garment.ease"]?.isEnabled} onClick={() => store.run("garment.ease")} />
        <label className="flex items-center gap-2 text-[13px] text-ink">
          <input type="checkbox" className="size-4 accent-[var(--accent)]" checked={Boolean(states["settings.units"]?.isChecked)} onChange={() => store.run("settings.units")} />
          {m.units}
        </label>
      </PanelSection>
      <PanelSection title={m.figures} hint={m.avatarHint}>
        <div className="grid grid-cols-3 gap-2">
          {figures.map((entry) => <LibraryCard key={entry.id} entry={entry} onLoad={() => onLoad(entry.item)} />)}
        </div>
      </PanelSection>
      <AvatarPanel spec={spec} needsLegs={needsLegs} mannequin={mannequin} girths={girths} onChange={onMannequin} onReset={onResetAvatar} />
    </StepAdvanced>
  );
}
