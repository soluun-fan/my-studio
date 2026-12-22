"use client";

import { useDictionary } from "@/lib/i18n/useDictionary";
import type { ReviewField } from "@/types/photo";

type PhotoQuestionProps = {
  field: ReviewField;
  /** How many questions are left, this one included. */
  left: number;
  value: string | number;
  /** The answers offered; null for a length, which is set by dragging its line on the photo. */
  choices: readonly string[] | null;
  /** What a second reading of the photo chose instead: then only the two are offered, with "not sure", which keeps the first. */
  other?: string | number;
  nameOf: (choice: string | number) => string;
  onAnswer: (choice: string | number) => void;
};

/**
 * One thing the photo did not show clearly, asked in words: tap the answer. The studio's own guess is offered first. When two
 * readings of the photo disagreed (`other`), it asks "this or that?" instead of guessing.
 */
export default function PhotoQuestion({ field, left, value, choices, nameOf, onAnswer, other }: PhotoQuestionProps) {
  const t = useDictionary().photo.review;
  const isSplit = other !== undefined && other !== value;
  const answers = isSplit ? [value, other] : choices ? [value, ...choices.filter((choice) => choice !== value)] : [value];
  const question = isSplit ? t.eitherOr.replace("{a}", nameOf(value)).replace("{b}", nameOf(other)) : t.questions[field];
  return (
    <div role="group" aria-label={question} className="my-1.5 rounded-md border border-accent bg-surface-2 p-2">
      <p className="flex items-start justify-between gap-2 text-[12px] font-medium text-ink">
        {question}
        <span className="shrink-0 text-[10px] font-normal text-ink-2">{t.questionsLeft.replace("{count}", String(left))}</span>
      </p>
      <div className="mt-1.5 flex flex-wrap gap-1">
        {answers.map((answer) => (
          <button
            key={answer}
            type="button"
            onClick={() => onAnswer(answer)}
            className={`rounded-full border px-2 py-0.5 ${answer === value && !isSplit ? "border-accent bg-accent text-accent-ink" : "border-line text-ink hover:bg-surface-3"}`}
          >
            {nameOf(answer)}
          </button>
        ))}
        {isSplit && (
          <button type="button" onClick={() => onAnswer(value)} className="rounded-full px-2 py-0.5 text-ink-2 underline-offset-2 hover:underline">
            {t.notSure}
          </button>
        )}
      </div>
      {!isSplit && <p className="mt-1 text-[10px] text-ink-2">{choices ? t.ourGuess : t.orDrag}</p>}
    </div>
  );
}
