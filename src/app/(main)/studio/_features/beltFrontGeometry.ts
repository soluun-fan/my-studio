import { BoxGeometry, type BufferGeometry, CatmullRomCurve3, CylinderGeometry, TorusGeometry, TubeGeometry, Vector3 } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { BeltKind } from "@/types/style";
import { plainClothAttributes } from "./plainClothAttributes";

/** What is drawn at a belt's front (local m: x round the belt, y up, z out of it): metal, the belt's own strap, and a lacing cord. */
export type BeltFrontParts = { metal: BufferGeometry | null; strap: BufferGeometry | null; cord: BufferGeometry | null };

/** A buckle's frame bar (m): its thickness and depth; the frame is this much taller than the belt and this wide against its height. */
const BAR = 0.0045, DEPTH = 0.003, TALLER = 1.25, WIDE = 0.7;
/** A corset belt's lacing: crossings up its front, the eyelets this far apart across, and the cord's radius (m). */
const CROSSINGS = 4, EYELETS_APART = 0.045, CORD_R = 0.0018;

const box = (w: number, h: number, d: number, x: number, y: number, z: number) => new BoxGeometry(w, h, d).translate(x, y, z);

/**
 * A leather belt's buckle (D-77, D-91): a metal frame with its centre bar and prong, the belt's end coming through it and on round
 * the belt through a leather keeper loop, its tip rounded off, with three punched holes past the prong (drawn dark as the cord).
 */
function buckle(width: number): BeltFrontParts {
  const h = width * TALLER, w = h * WIDE, z = DEPTH + 0.004;
  const metal = mergeGeometries([
    box(w, BAR, DEPTH, 0, (h - BAR) / 2, z), box(w, BAR, DEPTH, 0, -(h - BAR) / 2, z),
    box(BAR, h, DEPTH, -(w - BAR) / 2, 0, z), box(BAR, h, DEPTH, (w - BAR) / 2, 0, z),
    // The centre bar the prong turns on, and the prong lying across to the frame's far side.
    box(BAR * 0.8, h - BAR, DEPTH * 0.8, -w * 0.05, 0, z - DEPTH * 0.2),
    box(w * 0.55, BAR * 0.55, DEPTH * 0.7, w * 0.2, 0, z + DEPTH * 0.65),
  ]);
  // The end: through the frame and on round the belt, then the keeper loop round both layers just past the frame.
  const tail = 0.1, keeperAt = w / 2 + 0.016;
  const strap = plainClothAttributes(mergeGeometries([
    box(tail, width * 0.98, 0.003, tail / 2 + w * 0.1, 0, 0.004),
    new CylinderGeometry(width * 0.49, width * 0.49, 0.003, 16, 1, false, 0, Math.PI).rotateX(Math.PI / 2).translate(tail + w * 0.1, 0, 0.004),
    box(0.012, width * 1.12, 0.008, keeperAt, 0, 0.005),
  ].map((part) => part.toNonIndexed())));
  const holes = mergeGeometries([0, 1, 2].map((k) => new CylinderGeometry(0.0022, 0.0022, 0.0034, 10).rotateX(Math.PI / 2).translate(keeperAt + 0.022 + k * 0.02, 0, 0.0045)));
  return { metal, strap, cord: holes };
}

/** A corset belt's front: two rows of eyelets and a cord laced across between them, crossing up the belt. */
function lacing(width: number): BeltFrontParts {
  const rows = CROSSINGS + 1, half = EYELETS_APART / 2, z = 0.004, rise = (width * 0.8) / CROSSINGS;
  const eyeletAt = (side: number, k: number) => new Vector3(side * half, -width * 0.4 + k * rise, z);
  const eyelets: BufferGeometry[] = [], cords: BufferGeometry[] = [];
  for (let k = 0; k < rows; k++) for (const side of [-1, 1]) eyelets.push(new TorusGeometry(0.0035, 0.0011, 6, 12).translate(eyeletAt(side, k).x, eyeletAt(side, k).y, z));
  for (let k = 0; k < CROSSINGS; k++) {
    for (const side of [-1, 1]) {
      const [a, b] = [eyeletAt(side, k), eyeletAt(-side, k + 1)], mid = a.clone().lerp(b, 0.5).setZ(z + 0.003);
      cords.push(new TubeGeometry(new CatmullRomCurve3([a, mid, b]), 8, CORD_R, 5));
    }
  }
  // The bow's two ends hanging from the top pair.
  for (const side of [-1, 1]) {
    const top = eyeletAt(side, CROSSINGS);
    cords.push(new TubeGeometry(new CatmullRomCurve3([top, new Vector3(side * 0.012, top.y + 0.01, z + 0.008), new Vector3(side * 0.03, top.y - 0.06, z + 0.012)]), 12, CORD_R, 5));
  }
  return { metal: mergeGeometries(eyelets), strap: null, cord: mergeGeometries(cords) };
}

/** What a leather or corset belt shows at its front, for a belt `width` (m) high; nothing for the others. */
export function beltFrontGeometry(kind: BeltKind, width: number): BeltFrontParts {
  if (kind === "leather") return buckle(width);
  if (kind === "corset") return lacing(width);
  return { metal: null, strap: null, cord: null };
}
