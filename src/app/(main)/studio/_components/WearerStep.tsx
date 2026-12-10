import type { Dictionary } from "@/types/i18n";
import type { Wearer } from "@/types/pattern";
import BodyFigure from "./BodyFigure";

type WearerStepProps = { value: Wearer | null; text: Dictionary["wizard"]["wearer"]; onChoose: (wearer: Wearer) => void };

const WEARERS: Wearer[] = ["woman", "man"];

/** First dialog step: who the tee is for, shown as two figures to pick from. */
export default function WearerStep({ value, text, onChoose }: WearerStepProps) {
  return (
    <div role="radiogroup" aria-label={text.title} className="grid grid-cols-2 gap-3">
      {WEARERS.map((wearer) => {
        const isChosen = value === wearer;
        return (
          <button
            key={wearer}
            type="button"
            role="radio"
            aria-checked={isChosen}
            onClick={() => onChoose(wearer)}
            className={`flex flex-col items-center gap-2 rounded-xl border-2 px-3 pt-4 pb-3 transition ${isChosen ? "border-accent bg-accent-soft" : "border-line hover:border-line-strong"}`}
          >
            <BodyFigure wearer={wearer} className="h-40 sm:h-48" />
            <span className={`text-[15px] font-semibold ${isChosen ? "text-accent-strong" : "text-ink"}`}>{text[wearer]}</span>
          </button>
        );
      })}
    </div>
  );
}
