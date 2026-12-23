"use client";

import { Image as ImageIcon, X } from "lucide-react";
import { useState } from "react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { UndraftedDetail } from "@/types/ai";
import type { GarmentSpec } from "@/types/pattern";
import { garmentKind } from "@/lib/pattern/garmentKind";
import { sashPatternOf } from "@/lib/pattern/sashPatternOf";
import type { FabricId, FabricPrint } from "@/types/fabric";
import { applyDraggedLength } from "../_features/applyDraggedLength";
import { openAsVest } from "../_features/openAsVest";
import { photoLeftOut } from "../_features/photoLeftOut";
import { stillLeftOut } from "../_features/stillLeftOut";
import PhotoGarmentRow from "./PhotoGarmentRow";
import PhotoTypeLine from "./PhotoTypeLine";
import { usePhotoParts } from "../_features/usePhotoParts";
import { useShape } from "../_features/useShape";
import { placedMotifOf } from "@/lib/prints/placedMotifOf";
import { photoChoice } from "../_features/photoChoice";
import { sashChoiceOf } from "../_features/sashChoiceOf";
import { useStudioReview } from "../_features/useStudioReview";
import { useDecorationCopy } from "../_features/useDecorationCopy";
import DecorationBoxDrag from "./DecorationBoxDrag";
import DecorationCopyRow from "./DecorationCopyRow";
import { useSewingStage } from "../_features/useSewingStage";
import { reviewForKind } from "../_features/reviewForKind";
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
  /** Until the user opens or folds it: open beside the garment, folded on a phone, where it would cover it. */
  const [isOpen, setIsOpen] = useState<boolean | null>(null);
  // While «Амьдаар оёх» sews, the photo shrinks to a thumbnail so it does not hide the энгэр (owner, 2026-12-23); a click opens it again.
  const isSewing = useSewingStage() !== null, [isSmall, setIsSmall] = useState(false), [wasSewing, setWasSewing] = useState(false);
  if (isSewing !== wasSewing) { setWasSewing(isSewing); if (isSewing) setIsSmall(true); }
  const review = reviewForKind(useStudioReview(true), garmentKind(spec)), guides = review?.guides, dragHint = dictionary.photo.review.dragHint;
  const copy = useDecorationCopy(photo, review?.body ?? null, spec, studio.setSpec);
  const shape = useShape(), found = usePhotoParts(review, spec.addedParts), kept = stillLeftOut(garmentKind(spec), details, review?.leftOut), missing = photoLeftOut(kept.details, kept.leftOut, dictionary);
  const current = { fit: spec.style.fit, neckline: spec.style.neckline, skirt: spec.style.skirt ?? "straight", sleeve: garmentKind(spec) === "dress" ? (spec.style.dressSleeve ?? "none") : spec.measurements.sleeve, length: spec.measurements.length, fabric, print, belt: sashChoiceOf(spec.style),
    trim: spec.prints?.pieces?.deelCollarEdging ? "contrast" : "none", buttons: spec.style.deelButtons ?? "knots",
    cuff: spec.prints?.pieces?.deelSleeveFacing || spec.prints?.pieces?.deelCuff ? "contrast" : "plain",
    trimWidth: spec.style.deelTrimWidth ?? "line", beltKind: spec.style.beltKind ?? "sash", sashPattern: sashPatternOf(spec), lower: review?.lower ?? "none", motif: placedMotifOf(spec.prints) };

  const folded = (
    <button
      type="button"
      onClick={() => setIsOpen(true)}
      className={`${isOpen === null ? "sm:hidden" : ""} ${shape?.target ? "max-sm:hidden" : ""} absolute bottom-3 left-3 z-20 flex items-center gap-1.5 max-sm:top-2 max-sm:bottom-auto max-sm:left-14 max-sm:h-10 rounded-md border border-line bg-surface/95 px-2.5 py-1.5 text-[12px] text-ink-2 shadow-lg backdrop-blur hover:text-ink`}
    >
      <ImageIcon className="size-3.5" aria-hidden />
      {t.show}
      {found.toCheck > 0 && <span className="rounded bg-[var(--warn)]/15 px-1.5 text-[10px] text-ink">{dictionary.photo.review.toCheck.replace("{count}", String(found.toCheck))}</span>}
    </button>
  );
  if (isOpen === false) return folded;
  if (isSmall) return (
    <button type="button" onClick={() => setIsSmall(false)} aria-label={t.show} title={t.show} className="absolute bottom-3 left-3 z-20 overflow-hidden rounded-md border border-line bg-surface/95 shadow-lg max-sm:hidden">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo} alt={t.alt} className="block size-14 object-cover" />
    </button>
  );

  return (
    <>
      {isOpen === null && folded}
      <figure className={`${isOpen === null ? "hidden sm:flex" : "flex"} absolute inset-x-3 bottom-3 z-20 max-h-[calc(100%-1.5rem)] flex-col overflow-hidden rounded-md border border-line bg-surface/95 text-[12px] text-ink shadow-lg backdrop-blur sm:right-auto sm:w-60`}>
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
              <img src={photo} alt={t.alt} className="block max-h-36 max-w-full sm:max-h-56" />
              {guides && !copy.isOn && <PhotoGuideLines guides={guides} onDrop={(drop) => applyDraggedLength(spec, guides, drop, studio.setSpec)} />}
              {copy.isOn && <DecorationBoxDrag label={t.copy.start} onBox={(box) => void copy.place(box)} />}
            </div>
          </div>
          {guides && !copy.isOn && <p className="px-2.5 pt-1 text-[10px] leading-snug text-ink-2">{dragHint}</p>}
          <DecorationCopyRow copy={copy} />
          {shape && <PhotoPartsList found={found} shape={shape} onPick={() => { if (window.matchMedia("(max-width: 639px)").matches) setIsOpen(false); }} />}
          {review?.garmentType && <PhotoTypeLine type={review.garmentType} kind={garmentKind(spec)} />}
          <PhotoGarmentRow spec={spec} setSpec={studio.setSpec} hasSleeveRow={Boolean(review?.items.some(({ field }) => field === "sleeve"))} />
          {review && <PhotoReviewList review={review} current={current} kind={garmentKind(spec)} onChoose={photoChoice(studio)} />}
          {/* A хантааз read as something else is one click away (D-98): the photo, colours and fabric stay. */}
          {garmentKind(spec) !== "vest" && (
            <button type="button" onClick={() => openAsVest(studio)} className="mx-2.5 my-1.5 rounded-md border border-line px-2 py-1 text-[11px] font-medium text-accent-strong hover:bg-surface-2">
              {dictionary.photo.openAsVest}
            </button>
          )}
          {missing.length > 0 && (
            <p role="note" className="border-t border-line px-2.5 py-1.5 text-[11px] leading-snug text-ink-2">
              {t.undrafted.replace("{list}", missing.join(", "))}
            </p>
          )}
        </div>
      </figure>
    </>
  );
}
