"use client";

import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { FABRIC_TUNING_RANGES } from "@/lib/cloth/fabricTuningRanges";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { FabricDye, FabricId, FabricPhysics, FabricTuning } from "@/types/fabric";
import { useCommandStates } from "../_features/useCommandStates";
import { useCommandStore } from "../_features/useCommandStore";
import AdvancedNote from "./AdvancedNote";
import FabricContactSection from "./FabricContactSection";
import FabricPropertySlider from "./FabricPropertySlider";
import PanelSection from "./PanelSection";
import PieceFabricSection from "./PieceFabricSection";
import StepAdvanced from "./StepAdvanced";

type FabricAdvancedProps = {
  material: FabricId; dye: FabricDye; tuning?: FabricTuning;
  onProperty: (key: keyof FabricTuning, value: number) => void; onReset: () => void;
  /** The selected drafted piece (null: none), the fabric it is cut from and the way to change it. */
  piece: { label: string | null; fabric?: FabricId; onFabric: (fabric: FabricId | null) => void };
};

const PROPERTIES = Object.keys(FABRIC_TUNING_RANGES) as (keyof FabricPhysics)[];

/**
 * The Fabric step's «Нарийвчилсан» (D-102): how the fabric behaves (Pro's Property Editor physics and friction, in plain words),
 * a fabric for one piece, and free mode, whose «Fine drape» then sits on the 3D view.
 */
export default function FabricAdvanced({ material, dye, tuning, onProperty, onReset, piece }: FabricAdvancedProps) {
  const t = useDictionary(), s = t.steps, m = s.more, p = t.properties;
  const preset = FABRIC_PRESETS[material], states = useCommandStates(), store = useCommandStore();
  return (
    <StepAdvanced title={s.advanced} hint={s.advancedHints.fabric}>
      <PanelSection title={m.physics}>
        <AdvancedNote>{m.physicsHint}</AdvancedNote>
        <div className="space-y-4">
          {PROPERTIES.map((key) => (
            <FabricPropertySlider key={key} property={key} label={p.names[key]} hint={p.hints[key]} value={tuning?.[key] ?? preset[key]} isEdited={tuning?.[key] !== undefined} onChange={(value) => onProperty(key, value)} />
          ))}
          <FabricContactSection preset={preset} tuning={tuning} onChange={onProperty} />
        </div>
        {tuning && <button type="button" onClick={onReset} className="flex h-10 w-full items-center justify-center rounded-md border border-line-strong text-[13px] font-medium text-ink transition hover:bg-surface-2">{p.reset}</button>}
      </PanelSection>
      <PieceFabricSection label={piece.label} material={material} fabric={piece.fabric} dye={dye} onFabric={piece.onFabric} />
      <PanelSection title={m.freeMode}>
        <label className="flex items-start gap-2">
          <input type="checkbox" aria-label={m.freeMode} className="mt-0.5 size-4 accent-[var(--accent)]" checked={Boolean(states["settings.free"]?.isChecked)} disabled={!states["settings.free"]?.isEnabled} onChange={() => store.run("settings.free")} />
          <span className="text-[12px] leading-snug text-ink-2">{m.freeModeHint}</span>
        </label>
      </PanelSection>
    </StepAdvanced>
  );
}
