"use client";

import { useDictionary } from "@/lib/i18n/useDictionary";
import type { GarmentKind } from "@/types/pattern";
import type { PhotoReview, ReviewField } from "@/types/photo";
import { reviewChoices } from "../_features/reviewChoices";
import { reviewValueName } from "../_features/reviewValueName";
import { usePhotoReview } from "../_features/usePhotoReview";
import PhotoQuestion from "./PhotoQuestion";
import ReviewChoice from "./ReviewChoice";

type PhotoReviewListProps = {
  review: PhotoReview;
  current: Record<ReviewField, string | number>;
  kind: GarmentKind;
  onChoose: (field: ReviewField, value: string) => void;
};

const MARKS = { high: "●", medium: "◐", low: "○" } as const;
const POOR_POSE = new Set(["unseen_body", "leaning", "turned"]);

/**
 * The photo review card (photo plan 1–2): what the reading chose, how sure it was, each choice a chip to change in place
 * (fabric by feel). What the photo did not show clearly is asked, one question at a time, before the user trusts the pattern (SPEC photo-to-3d §8).
 */
export default function PhotoReviewList({ review, current, kind, onChoose }: PhotoReviewListProps) {
  const dictionary = useDictionary(), t = dictionary.photo.review;
  const { rows, toCheck, confirm } = usePhotoReview(review, current);
  // A choice two readings disagreed on is asked first: it is the one most likely wrong.
  const asked = rows.find((row) => row.isToCheck && row.note === "split") ?? rows.find((row) => row.isToCheck);
  const answer = (field: ReviewField, value: string | number) => {
    confirm(field);
    if (value !== current[field]) onChoose(field, String(value));
  };
  const poseNote = !review.isPersonFound ? t.noPerson : review.quality && POOR_POSE.has(review.quality) ? t.poorPose : null;

  return (
    <section aria-label={t.title} className="border-t border-line px-2.5 py-1.5 text-[11px] leading-snug">
      <p className="flex items-center justify-between font-medium text-ink">
        {t.title}
        {toCheck > 0 && <span className="rounded bg-[var(--warn)]/15 px-1.5 text-[10px] text-ink">{t.toCheck.replace("{count}", String(toCheck))}</span>}
      </p>
      {asked && (
        <PhotoQuestion
          key={asked.field}
          field={asked.field}
          left={toCheck}
          value={current[asked.field]}
          choices={reviewChoices(asked.field, kind, current[asked.field])}
          nameOf={(choice) => reviewValueName(dictionary, asked.field, choice)}
          onAnswer={(choice) => answer(asked.field, choice)}
          other={asked.other}
        />
      )}
      <p className="text-[10px] text-ink-2">{t.tapToChange}</p>
      <ul className="mt-1 space-y-0.5">
        {rows.map((row) => {
          const value = current[row.field], choices = reviewChoices(row.field, kind, value);
          const nameOf = (choice: string | number) => reviewValueName(dictionary, row.field, choice);
          return (
            <li key={row.field} className={`flex items-start gap-1.5 rounded px-1 py-px ${row.isToCheck ? "bg-[var(--warn)]/10" : ""}`}>
              <span aria-label={t.confidence[row.confidence]} title={`${t.confidence[row.confidence]}: ${t.notes[row.note]}`} className="w-3 text-ink-2">{MARKS[row.confidence]}</span>
              <span title={t.notes[row.note]} className="w-14 shrink-0 text-ink-2">{t.fields[row.field]}</span>
              {choices ? (
                <ReviewChoice label={t.fields[row.field]} value={String(value)} choices={choices} nameOf={nameOf} onPick={(choice) => onChoose(row.field, choice)} />
              ) : (
                <span title={t.notes[row.note]} className="min-w-0 flex-1 truncate text-ink">{nameOf(value)}</span>
              )}
            </li>
          );
        })}
      </ul>
      {poseNote && <p role="note" className="mt-1 text-ink-2">{poseNote}</p>}
    </section>
  );
}
