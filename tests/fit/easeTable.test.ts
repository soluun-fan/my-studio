import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { bodyGirthAt } from "@/lib/fit/bodyGirthAt";
import { easeTable } from "@/lib/fit/easeTable";
import { garmentGirthAt } from "@/lib/fit/garmentGirthAt";
import { drapedParts } from "@/lib/garment/drapedParts";
import { settleGarment } from "@/lib/garment/settleGarment";
import { wearerOf } from "@/lib/garment/wearerOf";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { meshOfMannequin } from "@/lib/mannequin/meshOfMannequin";
import type { DrapedPart } from "@/types/drape";
import type { GarmentSpec } from "@/types/pattern";

const FORM = { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" } as const;

/** A tube of radius r round the y axis, from y 0 to 1, as a draped part. */
function tube(r: number, pieceId: DrapedPart["pieceId"] = "front"): DrapedPart {
  const position: number[] = [], index: number[] = [], around = 64;
  for (const y of [0, 1]) for (let k = 0; k < around; k++) position.push(r * Math.cos((2 * Math.PI * k) / around), y, r * Math.sin((2 * Math.PI * k) / around));
  for (let k = 0; k < around; k++) {
    const next = (k + 1) % around;
    index.push(k, next, around + k, next, around + next, around + k);
  }
  return { key: pieceId, pieceId, finish: "fabric", offset: [0, 0, 0], position, flat: [], uv: [], tightness: [], index, trim: { lines: [] } as unknown as DrapedPart["trim"], stitches: [], patternLines: [] };
}

describe("tapes round garment and avatar (plan D10) and the ease table (H3)", () => {
  it("a tape round a tube reads its circumference, leaves sleeves out, and reads 0 where there is no cloth", () => {
    expect(garmentGirthAt([tube(0.15)], 0.5)?.girth).toBeCloseTo(2 * Math.PI * 0.15, 3);
    expect(garmentGirthAt([tube(0.15), { ...tube(0.4, "sleeve"), key: "sleeveLeft" }], 0.5)?.girth).toBeCloseTo(2 * Math.PI * 0.15, 3);
    expect(garmentGirthAt([tube(0.15)], 2)).toBeNull();
  });

  const easeOf = (fit: GarmentSpec["style"]["fit"]) => {
    const spec = { ...DEFAULT_SPEC, style: { ...DEFAULT_SPEC.style, fit } };
    const { design, cut, positions } = settleGarment({ spec, fabric: "jersey", mannequin: FORM });
    const mannequin = meshOfMannequin(buildMannequin(wearerOf(spec, FORM)));
    return { rows: easeTable(drapedParts(design, cut, positions), mannequin), mannequin };
  };

  it("reads the avatar's own chest at the bust, and more ease the looser the tee", () => {
    const [slim, regular, oversized] = (["slim", "regular", "oversized"] as const).map(easeOf);
    const bust = (rows: ReturnType<typeof easeOf>["rows"]) => rows.find((row) => row.level === "bust")!;
    expect(Math.abs(bodyGirthAt(regular.mannequin, regular.mannequin.landmarks.bustY)!.girth * 100 - DEFAULT_SPEC.measurements.chest)).toBeLessThan(3);
    expect(bust(slim.rows).easeCm).toBeGreaterThan(0);
    expect(bust(regular.rows).easeCm).toBeGreaterThan(bust(slim.rows).easeCm);
    expect(bust(oversized.rows).easeCm).toBeGreaterThan(bust(regular.rows).easeCm);
    for (const row of regular.rows) expect(row.easeCm).toBeCloseTo(row.garmentCm - row.bodyCm, 0);
  }, 600_000);
});
