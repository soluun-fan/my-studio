"use client";

import { useState } from "react";
import { BUTTON } from "@/lib/trims/buttonSettings";
import type { Button, ButtonStyle, Buttonhole } from "@/types/buttons";
import type { ClothPieceId } from "@/types/freePiece";
import type { Point } from "@/types/pattern";

/** What a click on a piece does: sews a button there, cuts a buttonhole there, or buttons a button through a hole (CLO's Buttoning). */
export type ButtonMode = "button" | "hole" | "link";

type Store = {
  addButton: (button: Omit<Button, "id">) => Button["id"] | null; addHole: (hole: Omit<Buttonhole, "id">) => Buttonhole["id"] | null;
  link: (buttonId: string, holeId?: Buttonhole["id"]) => void;
};

/**
 * The 2D button tool (G1): a click on a piece sews a button (in the style set in the panel) or cuts a buttonhole that fits it
 * (the button's width plus `holeEase`), running across or along the grain. In link mode a button is clicked, then a hole. What
 * was made last is picked, so the panel then changes it.
 */
export function useButtonTool(store: Store) {
  const [mode, setMode] = useState<ButtonMode>("button");
  const [style, setStyle] = useState<ButtonStyle>({ sizeMm: BUTTON.sizeMm.first, holes: 4, colour: BUTTON.colour });
  const [angle, setAngle] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [linking, setLinking] = useState<Button["id"] | null>(null);
  const place = (piece: ClothPieceId, at: Point) => {
    if (mode === "button") return setSelected(store.addButton({ ...style, piece, at }));
    if (mode === "hole") return setSelected(store.addHole({ piece, at, lengthMm: Math.min(BUTTON.holeLengthMm.max, style.sizeMm + BUTTON.holeEase), angle }));
  };
  const clickButton = (id: Button["id"]) => { setSelected(id); if (mode === "link") setLinking(id); };
  const clickHole = (id: Buttonhole["id"]) => {
    setSelected(id);
    if (mode !== "link" || !linking) return;
    store.link(linking, id);
    setLinking(null);
  };
  const changeMode = (next: ButtonMode) => { setMode(next); setLinking(null); };
  return { mode, setMode: changeMode, style, setStyle, angle, setAngle, selected, select: setSelected, linking, place, clickButton, clickHole };
}
