"use client";

import { Image as ImageIcon, X } from "lucide-react";
import { useState } from "react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { UndraftedDetail } from "@/types/ai";
import type { GarmentSpec } from "@/types/pattern";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { FabricId, FabricPrint } from "@/types/fabric";
import { applyDraggedLength } from "../_features/applyDraggedLength";
import { photoLeftOut } from "../_features/photoLeftOut";
import { usePhotoParts } from "../_features/usePhotoParts";
import { useShape } from "../_features/useShape";
import { photoChoice } from "../_features/photoChoice";
import { useStudioReview } from "../_features/useStudioReview";
import PhotoGuideLines from "./PhotoGuideLines";
import PhotoPartsList from "./PhotoPartsList";
import PhotoReviewList from "./PhotoReviewList";

/** `look`: the studio's current choices, so the review can tell which ones the user has changed since. */
type PhotoReferenceProps = {
  photo: string;
  details: readonly UndraftedDetail[];
  look: { spec: GarmentSpec; fabric: FabricId; print: FabricPrint };
  /** The studio setters a choice changed on the review card goes through. */
  studio: Parameters<typeof photoChoice>[0];
};

/**
 * The photo the garment was read from, kept in a corner of the views so the 3D garment and its pattern can be compared with it,
 * what the reading chose from it and how sure it was, and what it showed that Uran does not draft yet.
 */
export default function PhotoReference({ photo, details, look: { spec, fabric, print }, studio }: PhotoReferenceProps) {
  const dictionary = useDictionary(), t = dictionary.photo.reference;
  const [isOpen, setIsOpen] = useState(true);
  const review = useStudioReview(true), guides = review?.guides, dragHint = dictionary.photo.review.dragHint;
  const shape = useShape(), found = usePhotoParts(review, spec.addedParts), missing = photoLeftOut(details, review?.leftOut, dictionary);
  const current = { fit: spec.style.fit, neckline: spec.style.neckline, skirt: spec.style.skirt ?? "straight", sleeve: spec.measurements.sleeve, length: spec.measurements.length, fabric, print };

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="absolute bottom-3 left-3 z-20 flex items-center gap-1.5 rounded-md border border-line bg-surface/95 px-2.5 py-1.5 text-[12px] text-ink-2 shadow-lg backdrop-blur hover:text-ink"
      >
        <ImageIcon className="size-3.5" aria-hidden />
        {t.show}
      </button>
    );
  }

  return (
    <figure className="absolute bottom-3 left-3 z-20 flex max-h-[calc(100%-1.5rem)] w-52 flex-col overflow-hidden rounded-md border border-line bg-surface/95 text-[12px] text-ink shadow-lg backdrop-blur sm:w-60">
      <figcaption className="flex items-center justify-between gap-2 border-b border-line px-2.5 py-1.5">
        <span className="truncate font-medium">{t.title}</span>
        <button type="button" onClick={() => setIsOpen(false)} aria-label={t.hide} title={t.hide} className="flex size-6 items-center justify-center rounded text-ink-2 hover:bg-surface-2 hover:text-ink">
          <X className="size-3.5" aria-hidden />
        </button>
      </figcaption>
      <div className="min-h-0 overflow-y-auto">
      {/* A data URL from this tab's storage: next/image cannot optimise it. */}
      <div className="flex justify-center bg-surface-2">
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo} alt={t.alt} className="block max-h-56 max-w-full" />
          {guides && <PhotoGuideLines guides={guides} onDrop={(drop) => applyDraggedLength(spec, guides, drop, studio.setSpec)} />}
        </div>
      </div>
      {guides && <p className="px-2.5 pt-1 text-[10px] leading-snug text-ink-2">{dragHint}</p>}
      {shape && <PhotoPartsList found={found} shape={shape} />}
      {review && <PhotoReviewList review={review} current={current} kind={garmentKind(spec)} onChoose={photoChoice(studio)} />}
      {missing.length > 0 && (
        <p role="note" className="border-t border-line px-2.5 py-1.5 text-[11px] leading-snug text-ink-2">
          {t.undrafted.replace("{list}", missing.join(", "))}
        </p>
      )}
      </div>
    </figure>
  );
}
