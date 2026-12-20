"use client";

import { useDictionary } from "@/lib/i18n/useDictionary";
import { pointOnArm } from "@/lib/photo/pointOnArm";
import type { PhotoGuides } from "@/types/photo";
import { usePhotoGuideDrag, type GuideDrop } from "../_features/usePhotoGuideDrag";

type PhotoGuideLinesProps = { guides: PhotoGuides; onDrop: (drop: GuideDrop) => void };

const percent = (share: number) => `${(share * 100).toFixed(2)}%`;

/**
 * The hem and the sleeve's end drawn on the user's photo where the reading found them, to drag into place (review card 3):
 * the studio turns where they are let go into centimetres on the wearer's figure.
 */
export default function PhotoGuideLines({ guides, onDrop }: PhotoGuideLinesProps) {
  const t = useDictionary().photo.review;
  const { placed, held, press, surface } = usePhotoGuideDrag(guides, onDrop);
  const sleeveEnd = placed.sleeveAt === null ? null : pointOnArm(guides.arm, placed.sleeveAt);

  return (
    <div {...surface} className={`absolute inset-0 touch-none ${held ? "cursor-grabbing" : ""}`}>
      {placed.hemY !== null && (
        <div
          role="slider"
          aria-label={t.dragHem}
          aria-valuenow={Math.round(placed.hemY * 100)}
          title={t.dragHem}
          onPointerDown={press("hem")}
          style={{ top: percent(placed.hemY) }}
          className="absolute inset-x-0 -mt-2 flex h-4 cursor-ns-resize items-center"
        >
          <span className="h-0 w-full border-t-2 border-dashed border-[var(--accent)] drop-shadow" />
          <span className="absolute right-0.5 rounded bg-accent px-1 text-[9px] leading-tight text-accent-ink">{t.hem}</span>
        </div>
      )}
      {sleeveEnd && (
        <button
          type="button"
          aria-label={t.dragSleeve}
          title={t.dragSleeve}
          onPointerDown={press("sleeve")}
          style={{ left: percent(sleeveEnd.x), top: percent(sleeveEnd.y) }}
          className="absolute -ml-2 -mt-2 size-4 cursor-move rounded-full border-2 border-white bg-accent shadow"
        />
      )}
    </div>
  );
}
