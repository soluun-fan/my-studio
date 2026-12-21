"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";

type ReviewChoiceProps = {
  label: string;
  value: string;
  choices: readonly string[];
  nameOf: (choice: string) => string;
  onPick: (choice: string) => void;
};

/** One choice of the photo review card as a chip: tap it to see the other choices and pick one in place. */
export default function ReviewChoice({ label, value, choices, nameOf, onPick }: ReviewChoiceProps) {
  const [isOpen, setIsOpen] = useState(false);
  const pick = (choice: string) => { setIsOpen(false); if (choice !== value) onPick(choice); };

  return (
    <span className="min-w-0 flex-1">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-label={`${label}: ${nameOf(value)}`}
        onClick={() => setIsOpen((open) => !open)}
        className="inline-flex max-w-full items-center gap-0.5 rounded-full border border-line bg-surface-2 px-1.5 text-ink hover:border-accent"
      >
        <span className="truncate">{nameOf(value)}</span>
        <ChevronDown className="size-3 shrink-0 text-ink-2" aria-hidden />
      </button>
      {isOpen && (
        <span role="listbox" aria-label={label} className="mt-0.5 flex flex-wrap gap-0.5">
          {choices.map((choice) => (
            <button
              key={choice}
              type="button"
              role="option"
              aria-selected={choice === value}
              onClick={() => pick(choice)}
              className={`rounded-full border px-1.5 ${choice === value ? "border-accent bg-accent text-accent-ink" : "border-line text-ink hover:bg-surface-2"}`}
            >
              {nameOf(choice)}
            </button>
          ))}
        </span>
      )}
    </span>
  );
}
