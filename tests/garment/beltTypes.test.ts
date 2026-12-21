import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { drapedParts } from "@/lib/garment/drapedParts";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { pieceContactsSchema } from "@/lib/drape/pieceContactsSchema";
import { BELT_TYPES } from "@/lib/trims/beltTypes";
import { withBelt } from "@/lib/trims/withBelt";
import type { BeltType } from "@/types/belt";
import type { DrapeRequest } from "@/types/drape";
import { garmentCrossings } from "./garmentCrossings";
import { settleDressedOver } from "./settleDressedOver";

// Belt types (owner, 2026-12-17): the same tee with a leather, a suede, a webbing and an elastic belt, each a ring closed round the waist.
// Each sits at the waist outside the tee. The elastic is cut snug (no ease, 80 % across its grain): at 90 % with 2 cm ease it slid
// 12 cm to the hips. A soft sash slides 18 cm, and snug it crosses the tee unless cut thick from jersey: parked until it can be tied. A belt is dressed
// last (`FreePiece.dressedLast`): sewn together with the tee, the ring closed across the back through it (leather, 143 crossings).
const MANNEQUIN = { kind: "form", gender: "female", display: "torso", pose: "relaxed" } as const;
const AT = { x: 200, y: 10 };

/** A drape request for the tee with a belt of `type`, and the belt's piece id. */
function belted(type: BeltType): { request: DrapeRequest; piece: string } {
  const added = withBelt(DEFAULT_SPEC, type, AT, "Belt")!;
  return {
    piece: added.piece,
    request: {
      spec: added.spec, fabric: "jersey", mannequin: MANNEQUIN,
      pieceContacts: { [added.piece]: added.contact },
      ...(added.fabric ? { pieceFabrics: { [added.piece]: added.fabric } } : {}),
    },
  };
}

describe("withBelt", () => {
  it("adds a strap of its type round the waist, one layer out, closed into a ring, cut from its own fabric", () => {
    const leather = withBelt(DEFAULT_SPEC, "leather", AT, "Belt")!;
    const strap = leather.spec.freePieces![0];
    expect(strap).toMatchObject({ id: "free-1", allowance: 0, name: "Belt", dressedLast: true, trim: { kind: "belt" } });
    expect(leather.spec.arrangement).toEqual({ "free-1": "trunk.front.waist" });
    expect(leather.contact).toMatchObject({ layer: 1, strengthen: 12, thicknessMm: 3 });
    expect(leather.contact.tacks).toBeUndefined();
    const ring = leather.spec.seams!.added[0];
    expect([ring.a[0].piece, ring.b[0].piece]).toEqual(["free-1", "free-1"]);
    expect([ring.a[0].from.segment, ring.b[0].from.segment]).toEqual([1, 3]);
    expect(leather.fabric).toBe("fauxLeather");
    expect(withBelt(DEFAULT_SPEC, "sash", AT, "Sash")!.fabric).toBeNull();
    expect(withBelt(DEFAULT_SPEC, "elastic", AT, "Belt")!.contact.weftPct).toBe(80);
  });

  it("every belt's contact passes the server's check (a 75 % elastic was refused there)", () => {
    for (const type of Object.keys(BELT_TYPES) as BeltType[]) {
      const added = withBelt(DEFAULT_SPEC, type, AT, "Belt")!;
      expect(pieceContactsSchema.safeParse({ [added.piece]: added.contact }).success, type).toBe(true);
    }
  });
});

describe.each(["leather", "suede", "webbing", "elastic"] as const)("a %s belt draped", (type) => {
  const { request, piece } = belted(type);
  const { over, innerCount, positions: p, triangles, wearer } = settleDressedOver(request);
  const { design, cut } = over;
  const { landmarks } = buildMannequin(wearer);
  const belt = drapedParts(design, cut, over.positions).find(({ key }) => key === piece)!.position;
  const heights = Array.from(belt).filter((_, k) => k % 3 === 1);

  it("goes round the body at the waist, outside the tee, nothing through anything", () => {
    expect(Array.from(over.positions).every(Number.isFinite)).toBe(true);
    const angles = Array.from({ length: belt.length / 3 }, (_, v) => Math.atan2(belt[v * 3], belt[v * 3 + 2]));
    // Round the body: points at the front (|angle| < 0.5) and at the back (|angle| > 2.6).
    expect(angles.some((angle) => Math.abs(angle) < 0.5), "front").toBe(true);
    expect(angles.some((angle) => Math.abs(angle) > 2.6), "back").toBe(true);
    const middle = heights.reduce((sum, y) => sum + y, 0) / heights.length;
    expect(Math.abs(middle - landmarks.waistY), JSON.stringify({ middle, waistY: landmarks.waistY })).toBeLessThan(0.06);
    const where = new Map<string, number>(), ownerOf = (v: number) => (v < innerCount ? "tee" : "belt");
    const count = garmentCrossings(p, triangles, ([v], t) => {
      const pair = `${ownerOf(v)} through ${ownerOf(triangles[t])}`;
      where.set(pair, (where.get(pair) ?? 0) + 1);
    });
    expect(count, JSON.stringify([...where])).toBe(0);
  });

  it("is closed round the body: its two ends meet", () => {
    const { a, b } = cut.threads, own = new Set(cut.panels[design.pieces.findIndex(({ key }) => key === piece)].particleOf);
    expect(Array.from(a).some((v, s) => own.has(v) && own.has(b[s]))).toBe(true);
    const spread = Math.max(...heights) - Math.min(...heights);
    // Flat round the waist: not much taller than its width (3.5 or 5 cm) plus a little roll.
    expect(spread, `${type}: ${spread.toFixed(3)} m tall`).toBeLessThan(0.1);
  });
}, 900000);
