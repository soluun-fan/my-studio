"use client";

import { Eye, EyeOff } from "lucide-react";
import type { WorkspacePiece } from "@/types/dressWorkspace";
import type { Dictionary } from "@/types/i18n";

type ObjectBrowserProps = {
  pieces: WorkspacePiece[];
  selectedPieceId: string | null;
  hiddenPieceIds: string[];
  text: Dictionary["dress"]["workspace"]["objects"];
  onSelect: (pieceId: string) => void;
  onFocus: (pieceId: string) => void;
  onToggleHidden: (pieceId: string) => void;
};

/** Every piece as a row: colour swatch, name, cutting note and a visibility eye. Double-click zooms to it. */
export default function ObjectBrowser({ pieces, selectedPieceId, hiddenPieceIds, text, onSelect, onFocus, onToggleHidden }: ObjectBrowserProps) {
  return (
    <ul className="flex flex-col gap-px">
      {pieces.map((piece) => {
        const isSelected = piece.id === selectedPieceId;
        const isHidden = hiddenPieceIds.includes(piece.id);
        return (
          <li key={piece.id}>
            <div
              role="button"
              tabIndex={0}
              aria-pressed={isSelected}
              onClick={() => onSelect(piece.id)}
              onDoubleClick={() => onFocus(piece.id)}
              onKeyDown={(event) => event.key === "Enter" && onSelect(piece.id)}
              className={`group flex h-9 cursor-pointer items-center gap-2.5 rounded px-2 ${
                isSelected ? "bg-accent-soft text-ink ring-1 ring-accent/60" : "text-ink-2 hover:bg-surface-2 hover:text-ink"
              } ${isHidden ? "opacity-45" : ""}`}
            >
              <span className="size-3.5 shrink-0 rounded-sm border border-line-strong" style={{ background: `var(--piece-${piece.colourIndex})` }} aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12.5px] font-medium">{piece.name}</span>
                <span className="block truncate text-[11px] text-ink-3">{piece.cutNote}</span>
              </span>
              <button
                type="button"
                aria-label={isHidden ? text.show : text.hide}
                title={isHidden ? text.show : text.hide}
                onClick={(event) => {
                  event.stopPropagation();
                  onToggleHidden(piece.id);
                }}
                className="flex size-6 items-center justify-center rounded text-ink-3 hover:bg-surface-3 hover:text-ink"
              >
                {isHidden ? <EyeOff className="size-3.5" aria-hidden /> : <Eye className="size-3.5" aria-hidden />}
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
