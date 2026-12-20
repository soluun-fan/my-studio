"use client";

import { useDictionary } from "@/lib/i18n/useDictionary";
import type { PhotoReview, ReviewField } from "@/types/photo";
import { usePhotoReview } from "../_features/usePhotoReview";

type PhotoReviewListProps = { review: PhotoReview; current: Record<ReviewField, string | number> };

const MARKS = { high: "●", medium: "◐", low: "○" } as const;
const POOR_POSE = new Set(["unseen_body", "leaning", "turned"]);

/** What the photo reading chose, how sure it was, and which choices still want a look (SPEC photo-to-3d §8). */
export default function PhotoReviewList({ review, current }: PhotoReviewListProps) {
  const t = useDictionary().photo.review;
  const { rows, toCheck, confirm } = usePhotoReview(review, current);
  const hints = review.hints && [review.hints.fit && t.hintFit[review.hints.fit], review.hints.skirt && t.hintSkirt[review.hints.skirt]].filter(Boolean).join(" · ");
  const poseNote = !review.isPersonFound ? t.noPerson : review.quality && POOR_POSE.has(review.quality) ? t.poorPose : null;

  return (
    <section aria-label={t.title} className="border-t border-line px-2.5 py-1.5 text-[11px] leading-snug">
      <p className="flex items-center justify-between font-medium text-ink">
        {t.title}
        {toCheck > 0 && <span className="rounded bg-[var(--warn)]/15 px-1.5 text-[10px] text-ink">{t.toCheck.replace("{count}", String(toCheck))}</span>}
      </p>
      <ul className="mt-1 space-y-0.5">
        {rows.map((row) => (
          <li key={row.field} className={`flex items-center gap-1.5 rounded px-1 ${row.isToCheck ? "bg-[var(--warn)]/10" : ""}`}>
            <span aria-label={t.confidence[row.confidence]} title={t.confidence[row.confidence]} className="w-3 text-ink-2">{MARKS[row.confidence]}</span>
            <span className="text-ink">{t.fields[row.field]}</span>
            <span className="min-w-0 flex-1 truncate text-ink-2">{t.notes[row.note]}</span>
            {row.isToCheck && (
              <button type="button" onClick={() => confirm(row.field)} className="shrink-0 rounded border border-line px-1 text-[10px] text-ink hover:bg-surface-2">
                {t.confirm}
              </button>
            )}
          </li>
        ))}
      </ul>
      {hints && <p role="note" className="mt-1 text-ink-2">{t.shape.replace("{hints}", hints)}</p>}
      {poseNote && <p role="note" className="mt-1 text-ink-2">{poseNote}</p>}
    </section>
  );
}
