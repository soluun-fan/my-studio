import { useDictionary } from "@/lib/i18n/useDictionary";
import type { PhotoParts } from "../_features/usePhotoParts";
import type { ShapeStudio } from "../_features/useShapeStudio";
import PhotoPartRow from "./PhotoPartRow";

/** The sewn-on parts found in the photo (plan E6), each as its picture: tap one to shape it on the 3D garment, change it or take it off. */
export default function PhotoPartsList({ found: { rows, toCheck, confirm }, shape, onPick }: { found: PhotoParts; shape: ShapeStudio; onPick: () => void }) {
  const t = useDictionary().photo.review;
  if (rows.length === 0) return null;
  return (
    <section aria-label={t.parts} className="border-t border-line px-2 py-1.5">
      <p className="flex items-center justify-between px-0.5 text-[11px] font-medium text-ink">
        {t.parts}
        {toCheck > 0 && <span className="rounded bg-[var(--warn)]/15 px-1.5 text-[10px]">{t.toCheck.replace("{count}", String(toCheck))}</span>}
      </p>
      <p className="px-0.5 text-[10px] text-ink-2">{t.partsHint}</p>
      <ul className="mt-1 space-y-1">{rows.map((row) => <PhotoPartRow key={row.part.id} row={row} shape={shape} onPick={onPick} onConfirm={() => confirm(row.part.id)} />)}</ul>
    </section>
  );
}
