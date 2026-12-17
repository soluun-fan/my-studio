"use client";

import { firstGraphicPlace } from "@/lib/graphics/firstGraphicPlace";
import { GRAPHIC } from "@/lib/graphics/graphicSettings";
import { readGraphicFile } from "@/lib/graphics/readGraphicFile";
import type { ClothPieceId } from "@/types/freePiece";
import type { DraftedPattern } from "@/types/pattern";
import type { GraphicStudio } from "@/types/pieceGraphic";
import { useRegisterCommands } from "./useRegisterCommands";

/** Asks for one picture file; nothing if the dialog is closed. */
const pickFile = (onFile: (file: File) => void) => {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = GRAPHIC.types.join(",");
  input.onchange = () => { const file = input.files?.[0]; if (file) onFile(file); };
  input.click();
};

/**
 * Materials › Graphic… (F4, CLO's Graphic tool): a PNG, JPG or SVG from this computer put in the middle of the selected piece
 * (or the first one), picked at once so it can be moved, resized and turned on the 2D sheet. One undo step; refusals in words.
 */
export function useGraphicCommand(studio: GraphicStudio, selectedPiece: ClothPieceId | null, pattern: DraftedPattern) {
  const target = pattern.pieces.find(({ id }) => id === selectedPiece) ?? pattern.pieces[0];
  const run = () => {
    if (!target) return studio.refuse("noPiece");
    if (studio.graphics.length >= GRAPHIC.most) return studio.refuse("full");
    pickFile(async (file) => {
      const read = await readGraphicFile(file);
      if (!read.isRead) return studio.refuse(read.refusal);
      studio.add({ piece: target.id, name: read.name, src: read.src, ...firstGraphicPlace(target, read.aspect) });
    });
  };
  useRegisterCommands({ "fabric.graphic": { run, isEnabled: true } });
}
