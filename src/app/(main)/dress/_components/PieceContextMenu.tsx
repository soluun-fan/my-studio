"use client";

import { EyeOff, Eye, Focus } from "lucide-react";
import type { Dictionary } from "@/types/i18n";
import type { ContextMenuState } from "../_features/useContextMenu";

type PieceContextMenuProps = {
  menu: ContextMenuState;
  text: Dictionary["dress"]["workspace"]["context"];
  onFocus: (pieceId: string) => void;
  onHide: (pieceId: string) => void;
  onShowAll: () => void;
};

/** Right-click menu for a piece on the canvas. */
export default function PieceContextMenu({ menu, text, onFocus, onHide, onShowAll }: PieceContextMenuProps) {
  if (!menu) return null;
  const items = [
    { label: text.focus, icon: Focus, run: () => onFocus(menu.pieceId) },
    { label: text.hide, icon: EyeOff, run: () => onHide(menu.pieceId) },
    { label: text.showAll, icon: Eye, run: onShowAll },
  ];
  return (
    <ul role="menu" className="fixed z-50 min-w-48 rounded-md border border-line-strong bg-surface py-1 shadow-2xl shadow-black/40" style={{ left: menu.x, top: menu.y }}>
      {items.map((item) => (
        <li key={item.label} role="none">
          <button type="button" role="menuitem" onClick={item.run} className="flex h-7 w-full items-center gap-2 px-2.5 text-left text-[12.5px] text-ink hover:bg-accent hover:text-accent-ink">
            <item.icon className="size-3.5" aria-hidden />
            {item.label}
          </button>
        </li>
      ))}
    </ul>
  );
}
