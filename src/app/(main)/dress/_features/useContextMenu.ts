"use client";

import { useEffect, useState } from "react";

export type ContextMenuState = { x: number; y: number; pieceId: string } | null;

/** Right-click menu position for a piece; closes on any click, scroll or Escape. */
export function useContextMenu() {
  const [menu, setMenu] = useState<ContextMenuState>(null);

  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(null);
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close();
    window.addEventListener("click", close);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("click", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [menu]);

  return { menu, openMenu: setMenu, closeMenu: () => setMenu(null) };
}
