import { clothTightness } from "@/lib/drape/clothTightness";
import type { DrapedGarment, DrapeRequest } from "@/types/drape";
import { drapedParts } from "./drapedParts";
import { settleGarment } from "./settleGarment";
import { refineDrape } from "./refineDrape";
import { sewnGarmentOf } from "./sewnGarmentOf";
import { wearerOf } from "./wearerOf";

/** Sent to 0.01 mm: far finer than the eye, and a third of the size of full numbers. */
const STEPS_PER_METRE = 1e5;
const rounded = (values: number[]) => values.map((value) => Math.round(value * STEPS_PER_METRE) / STEPS_PER_METRE);

/** The finished garment, ready to draw: every piece draped at rest (and cut finer at the end), its flat pattern shape, its threads and its pattern lines. */
export function drapeGarment(request: DrapeRequest): DrapedGarment {
  const { design, positions: coarse } = settleGarment(request);
  const wearer = wearerOf(request.spec, request.mannequin);
  const { cut, state } = refineDrape(sewnGarmentOf(request.spec, wearer, request.construction), coarse, wearer, request.fabric);
  const { positions } = state;
  return {
    parts: drapedParts(design, cut, positions, clothTightness(state)).map((part) => ({
      ...part,
      position: rounded(part.position),
      flat: rounded(part.flat),
      uv: rounded(part.uv),
      tightness: part.tightness.map((value) => Math.round(value * 100) / 100),
      trim: { ...part.trim, lines: rounded(part.trim.lines) },
      stitches: part.stitches.map(rounded),
      patternLines: part.patternLines.map((line) => ({ ...line, points: rounded(line.points) })),
    })),
  };
}
