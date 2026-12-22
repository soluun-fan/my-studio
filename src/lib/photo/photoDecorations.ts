import type { DecorationBox, DecorationFrame, DecorationKind, DecorationOn, PhotoDecoration } from "@/types/photoDecoration";
import { decorationCutout } from "./decorationCutout";
import { decorationSpot } from "./decorationSpot";

type ReadDecoration = { kind: DecorationKind; on: DecorationOn; box: DecorationBox };

/** A box's margin round the decoration (share of its own size), so its outer ring is the cloth round it, not the decoration's edge. */
const MARGIN = 0.08;

/**
 * The decorations a reader saw on the garment (D-82), each cut from the photo itself (`decorationCutout`) and found on the body
 * (`decorationSpot`), in this browser. `read`: the reader's list, boxes on its 0–1000 grid. One that cannot be cut or placed is left out.
 */
export async function photoDecorations(photo: Blob, frame: DecorationFrame, read: readonly ReadDecoration[]): Promise<PhotoDecoration[]> {
  if (!read.length) return [];
  try {
    const bitmap = await createImageBitmap(photo);
    const found = read.flatMap(({ kind, on, box: grid }) => {
      const [padX, padY] = [((grid.right - grid.left) / 1000) * MARGIN, ((grid.bottom - grid.top) / 1000) * MARGIN];
      const box = { left: Math.max(0, grid.left / 1000 - padX), top: Math.max(0, grid.top / 1000 - padY), right: Math.min(1, grid.right / 1000 + padX), bottom: Math.min(1, grid.bottom / 1000 + padY) };
      // The picture and its size on the garment are both the box with its margin.
      const spot = decorationSpot(frame, box, on);
      const pixels = { x: box.left * bitmap.width, y: box.top * bitmap.height, width: (box.right - box.left) * bitmap.width, height: (box.bottom - box.top) * bitmap.height };
      const cut = spot && decorationCutout(bitmap, pixels);
      return spot && cut ? [{ kind, spot, ...cut }] : [];
    });
    bitmap.close();
    return found;
  } catch {
    return [];
  }
}
