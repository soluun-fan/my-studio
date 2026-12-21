import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { drapeOn } from "@/lib/garment/drapeOn";
import { requestWearer } from "@/lib/garment/requestWearer";
import type { FabricId } from "@/types/fabric";
import { garmentCrossings } from "./garmentCrossings";

/**
 * Long set-in sleeves on the studio's default figure (the whole body), judged on the drape the studio shows (`drapeOn`, refined),
 * not only the coarse fall the style tests check. Found 2026-12-21:
 * - 58 cm poplin crosses 5 times below the elbow on the coarse cloth only; refined it is clean.
 * - Cuffed jersey is clean at 66 cm but folds through itself above the cuff, just below the elbow, and at the left underarm
 *   at shorter lengths (54 cm: 40, 58 cm: 54, 62 cm: 19). Not monotonic in length, nor in the cuff's share (90 %: 3 at 58 cm,
 *   100 %: 47), so the cuff's 80 % (a TODO(pattern-maker) number) is not changed on a guess: the cloth-on-cloth contact is open.
 */
const KNOWN: Record<string, string> = { "58 cm cuffed jersey": "folds above the cuff below the elbow, and the left underarm through the back" };

describe.each([
  { name: "58 cm poplin", sleeve: 58, fabric: "poplin" as FabricId, hasCuffs: false },
  { name: "66 cm cuffed jersey", sleeve: 66, fabric: "jersey" as FabricId, hasCuffs: true },
  { name: "58 cm cuffed jersey", sleeve: 58, fabric: "jersey" as FabricId, hasCuffs: true },
])("a long set-in sleeve on the whole body, $name", ({ name, sleeve, fabric, hasCuffs }) => {
  it("drapes finite, with no cloth through cloth (or still crosses, if listed as known)", () => {
    const spec = { ...DEFAULT_SPEC, measurements: { ...DEFAULT_SPEC.measurements, sleeve }, style: { ...DEFAULT_SPEC.style, hasCuffs } };
    const request = { spec, fabric, mannequin: { kind: "body", gender: "female", display: "full", pose: "relaxed" } } as const;
    const { state } = drapeOn(request, requestWearer(request));
    expect(state.positions.every(Number.isFinite)).toBe(true);
    const crossings = garmentCrossings(state.positions, state.contact.triangles);
    if (KNOWN[name]) expect(crossings, `${name} no longer crosses: take it off KNOWN`).toBeGreaterThan(0);
    else expect(crossings, name).toBe(0);
  }, 900_000);
});
