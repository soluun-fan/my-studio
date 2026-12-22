"use client";

import { LoaderCircle } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { LIBRARY_DRAG_TYPE } from "../_features/libraryDragType";
import type { LibraryEntry } from "../_features/libraryEntries";
import { libraryThumbnailOf } from "../_features/libraryThumbnailOf";
import { useLibraryThumbnail } from "../_features/useLibraryThumbnail";

type LibraryCardProps = { entry: LibraryEntry; onLoad: () => void };

/**
 * One Library card: the engine's picture of it, its name. A click (Enter and Space too, as on any button) loads it, so a newcomer's first click does something;
 * the one already loaded is left alone, so CLO's double-click loads once and keeps the edits. It can be dragged onto a window.
 */
export default function LibraryCard({ entry, onLoad }: LibraryCardProps) {
  const t = useDictionary().library;
  const thumbnail = !entry.still ? libraryThumbnailOf(entry.thumbnail.request, entry.thumbnail.colour, entry.thumbnail.withGarment) : null;
  const url = useLibraryThumbnail(thumbnail?.key ?? null, thumbnail?.make ?? (() => Promise.reject(new Error("no thumbnail"))));
  const picture = entry.still
      // eslint-disable-next-line @next/next/no-img-element -- a small shipped picture; next/image adds nothing here
      ? <img src={entry.still} alt="" className="h-full w-full object-contain" draggable={false} />
      : url && url !== "failed"
      // eslint-disable-next-line @next/next/no-img-element -- a data URL drawn in the browser, nothing to optimise
      ? <img src={url} alt="" className="h-full w-full object-contain" draggable={false} />
      : <span className="flex flex-col items-center gap-1 text-[10px] text-ink-3">{url === "failed" ? t.failed : <><LoaderCircle className="size-4 animate-spin" aria-hidden />{t.making}</>}</span>;
  return (
    <button type="button" data-entry-id={entry.id} draggable onClick={() => { if (!entry.isCurrent) onLoad(); }}
      onDragStart={(event) => { event.dataTransfer.setData(LIBRARY_DRAG_TYPE, JSON.stringify(entry.item)); event.dataTransfer.effectAllowed = "copy"; }}
      aria-label={`${entry.label}${entry.isCurrent ? ` (${t.current})` : ""}`} title={entry.label}
      className={`group flex flex-col gap-1 rounded-md p-1 text-left transition ${entry.isCurrent ? "bg-select/15 ring-1 ring-select" : "hover:bg-surface-2"}`}>
      <span className={`flex items-center justify-center overflow-hidden rounded bg-surface-2 aspect-[4/5]`}>{picture}</span>
      <span className="block truncate text-[11px] leading-tight text-ink-2 group-hover:text-ink">{entry.label}</span>
    </button>
  );
}
