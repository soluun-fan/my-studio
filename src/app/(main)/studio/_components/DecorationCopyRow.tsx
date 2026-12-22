"use client";

import { Scissors } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { useDecorationCopy } from "../_features/useDecorationCopy";

type DecorationCopyRowProps = { copy: ReturnType<typeof useDecorationCopy> };

/** The photo card's one control for copying a decoration by hand (D-82): turn it on, then drag a box on the photo; why one was not placed. */
export default function DecorationCopyRow({ copy }: DecorationCopyRowProps) {
  const t = useDictionary().photo.reference.copy;
  if (!copy.canCopy) return null;
  return (
    <div className="border-t border-line px-2.5 py-1.5">
      <button type="button" onClick={copy.toggle} aria-pressed={copy.isOn}
        className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11.5px] ${copy.isOn ? "border-[var(--accent)] bg-accent text-accent-ink" : "border-line text-ink hover:bg-surface-2"}`}>
        <Scissors className="size-3.5" aria-hidden />
        {copy.isOn ? t.cancel : t.start}
      </button>
      {copy.isOn && <p className="pt-1 text-[10px] leading-snug text-ink-2">{t.hint}</p>}
      {copy.refusal && <p role="alert" className="pt-1 text-[10px] leading-snug text-bad">{t.none}</p>}
    </div>
  );
}
