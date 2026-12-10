"use client";

import { Image as ImageIcon, X } from "lucide-react";
import { useState } from "react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { UndraftedDetail } from "@/types/ai";

type PhotoReferenceProps = { photo: string; details: readonly UndraftedDetail[] };

/**
 * The photo the garment was read from, kept in a corner of the views so the 3D garment and its pattern can be compared with it,
 * and what it showed that Uran does not draft yet.
 */
export default function PhotoReference({ photo, details }: PhotoReferenceProps) {
  const t = useDictionary().photo.reference;
  const [isOpen, setIsOpen] = useState(true);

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
    <figure className="absolute bottom-3 left-3 z-20 w-44 overflow-hidden rounded-md border border-line bg-surface/95 text-[12px] text-ink shadow-lg backdrop-blur sm:w-52">
      <figcaption className="flex items-center justify-between gap-2 border-b border-line px-2.5 py-1.5">
        <span className="truncate font-medium">{t.title}</span>
        <button type="button" onClick={() => setIsOpen(false)} aria-label={t.hide} title={t.hide} className="flex size-6 items-center justify-center rounded text-ink-2 hover:bg-surface-2 hover:text-ink">
          <X className="size-3.5" aria-hidden />
        </button>
      </figcaption>
      {/* A data URL from this tab's storage: next/image cannot optimise it. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo} alt={t.alt} className="block max-h-72 w-full bg-surface-2 object-contain" />
      {details.length > 0 && (
        <p role="note" className="border-t border-line px-2.5 py-1.5 text-[11px] leading-snug text-ink-2">
          {t.undrafted} {details.map((detail) => t.details[detail]).join(", ")}
        </p>
      )}
    </figure>
  );
}
