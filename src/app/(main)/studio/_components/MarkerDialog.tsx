"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import MarkerSheet from "@/components/pattern/MarkerSheet";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { pieceLabel } from "@/lib/pattern/pieceLabel";
import type { FabricId } from "@/types/fabric";
import type { PatternPiece } from "@/types/pattern";
import { useMarkerLayout } from "../_features/useMarkerLayout";
import { lengthValue } from "../_features/lengthValue";
import { useStudioSettings } from "../_features/useStudioSettings";
import MarkerSettingsForm from "./MarkerSettingsForm";

type MarkerDialogProps = { pieces: PatternPiece[]; material: FabricId; onClose: () => void };

/**
 * The cutting marker window (CLO's 2D marker, plan I5): the fabric's width, shrinkage and nap, the marker drawn to scale,
 * its length and efficiency, and the pieces too wide for the fabric. Esc or the close button closes it.
 */
export default function MarkerDialog({ pieces, material, onClose }: MarkerDialogProps) {
  const t = useDictionary();
  const { settings, change, marker } = useMarkerLayout(pieces, material);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { dialog.current?.showModal(); }, []);
  const unplaced = [...new Set(marker.unplaced)].map((id) => pieceLabel(pieces.find((piece) => piece.id === id) ?? { id }, t.pattern.pieces)).join(", ");
  const { units } = useStudioSettings(), unit = t.pattern.units[units];
  const length = lengthValue(Math.ceil(marker.lengthCm), units, 0), width = lengthValue(marker.widthCm, units, 0);
  return (
    <dialog ref={dialog} onClose={onClose} aria-label={t.marker.title}
      className="m-auto max-h-[90vh] w-[min(960px,94vw)] overflow-y-auto rounded-lg border border-line bg-surface p-5 text-[13px] text-ink backdrop:bg-black/50">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-[15px] font-semibold">{t.marker.title}</h2>
        <button type="button" onClick={() => dialog.current?.close()} aria-label={t.marker.close} className="rounded p-1 text-ink-3 hover:bg-surface-2 hover:text-ink">
          <X className="size-4" aria-hidden />
        </button>
      </div>
      <p className="mb-4 text-[12px] text-ink-3">{t.marker.hint}</p>
      <MarkerSettingsForm settings={settings} onChange={change} />
      <div className="my-4 aspect-[3/1] w-full rounded border border-line bg-app p-2">
        <MarkerSheet marker={marker} label={fillTemplate(t.marker.sheet, { count: marker.placements.length, width, length, unit })} />
      </div>
      <p className="flex flex-wrap gap-x-6 gap-y-1 text-[13px] font-medium tabular-nums" aria-live="polite">
        <span>{fillTemplate(t.marker.length, { cm: length, unit, m: (marker.lengthCm / 100).toFixed(2) })}</span>
        <span>{fillTemplate(t.marker.efficiency, { percent: (marker.efficiency * 100).toFixed(1) })}</span>
      </p>
      {unplaced && (
        <p role="alert" className="mt-3 rounded border border-[var(--warn)] bg-surface-2 px-3 py-2 text-[12px] text-ink">
          {fillTemplate(t.marker.unplaced, { pieces: unplaced })}
        </p>
      )}
    </dialog>
  );
}
