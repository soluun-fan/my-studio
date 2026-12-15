"use client";

import { useState } from "react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { LIBRARY_DRAG_TYPE } from "../_features/libraryDragType";
import { libraryItemSchema, type LibraryItem } from "../_features/libraryItemSchema";

type LibraryDropZoneProps = { onLoad: (item: LibraryItem) => void; className: string; children: React.ReactNode };

/** The 3D and 2D windows as a place to drop a Library card on, as in CLO; anything else dragged in is ignored. */
export default function LibraryDropZone({ onLoad, className, children }: LibraryDropZoneProps) {
  const t = useDictionary().library;
  const [isOver, setIsOver] = useState(false);
  const carriesItem = (event: React.DragEvent) => event.dataTransfer.types.includes(LIBRARY_DRAG_TYPE);
  return (
    <div className={className}
      onDragOver={(event) => { if (!carriesItem(event)) return; event.preventDefault(); event.dataTransfer.dropEffect = "copy"; setIsOver(true); }}
      onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsOver(false); }}
      onDrop={(event) => {
        setIsOver(false);
        if (!carriesItem(event)) return;
        event.preventDefault();
        try {
          const parsed = libraryItemSchema.safeParse(JSON.parse(event.dataTransfer.getData(LIBRARY_DRAG_TYPE)));
          if (parsed.success) onLoad(parsed.data);
        } catch { /* not a Library card after all: nothing to load */ }
      }}>
      {children}
      {isOver && (
        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center border-2 border-dashed border-accent bg-accent/10">
          <span className="rounded-md bg-surface px-3 py-1.5 text-[13px] font-semibold text-ink shadow">{t.drop}</span>
        </div>
      )}
    </div>
  );
}
