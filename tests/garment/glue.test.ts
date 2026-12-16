import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { pieceContactsSchema } from "@/lib/drape/pieceContactsSchema";
import { glueTacks } from "@/lib/drape/glueTacks";
import { settleGarment } from "@/lib/garment/settleGarment";
import { sewnGarmentOf } from "@/lib/garment/sewnGarmentOf";
import { wearerOf } from "@/lib/garment/wearerOf";
import type { FreePiece } from "@/types/freePiece";
import type { TackChain } from "@/types/layers";
import type { GarmentSpec } from "@/types/pattern";

const FORM = { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" } as const;
const none = (): TackChain => ({ a: new Uint32Array(), b: new Int32Array(), target: new Float64Array(), isAvatar: new Uint8Array(), isSet: new Uint8Array(), strength: new Float32Array() });

describe("Glue (plan D7)", () => {
  it("bonds each point lying within 5 mm of the other piece to its nearest point there, once", () => {
    // Piece one: points 0, 1; piece two: points 2, 3. Point 0 lies 3 mm over point 2; point 1 is 5 cm from everything.
    const positions = Float64Array.of(0, 0, 0.003, 0.05, 0.05, 0.05, 0, 0, 0, 0.02, 0, 0);
    const chain = glueTacks({ ...none(), glue: [[Uint32Array.of(0, 1), Uint32Array.of(2, 3)]] }, positions);
    expect(Array.from(chain.a)).toEqual([0]);
    expect(Array.from(chain.b)).toEqual([2]);
    expect(chain.strength[0]).toBe(1);
    expect(glueTacks(chain, positions).a.length).toBe(1);
  });

  it("is checked in the drape request", () => {
    expect(pieceContactsSchema.safeParse({ sleeve: { glue: ["front"] } }).success).toBe(true);
    expect(pieceContactsSchema.safeParse({ sleeve: { glue: ["nothing"] } }).success).toBe(false);
  });

  it("a patch tacked by its corners onto the front and glued to it bonds there and lies on it", () => {
    const patch: FreePiece = {
      id: "free-1", start: { x: 0, y: 0 }, cut: "single", grainAngle: 0, allowance: 1,
      outline: [{ kind: "line", to: { x: 10, y: 0 } }, { kind: "line", to: { x: 10, y: 10 } }, { kind: "line", to: { x: 0, y: 10 } }, { kind: "line", to: { x: 0, y: 0 } }],
    };
    const spec: GarmentSpec = { ...DEFAULT_SPEC, freePieces: [patch] };
    const request = { spec, fabric: "jersey" as const, mannequin: FORM };
    // The patch's corners as the garment cuts it (cm in its flat frame), each tacked to a point of the front's left chest.
    const corners = sewnGarmentOf(spec, wearerOf(spec, FORM)).design.pieces.find(({ key }) => key === "free-1")!.edges.map(({ points }) => points[0]);
    const onFront = [{ x: 6, y: 22 }, { x: 16, y: 22 }, { x: 16, y: 32 }, { x: 6, y: 32 }];
    const tacks = corners.map((corner, k) => ({ at: { x: corner.x * 100, y: corner.y * 100 }, to: { piece: "front" as const, at: onFront[k] }, strength: 0.2 }));
    const tacked = settleGarment({ ...request, pieceContacts: { "free-1": { tacks } } });
    const glued = settleGarment({ ...request, pieceContacts: { "free-1": { tacks, glue: ["front"] } } });
    expect(glued.positions.every(Number.isFinite)).toBe(true);
    // Beyond its four corner tacks, glue bonds much of the patch to the front.
    expect(glued.state.tacks!.a.length).toBeGreaterThan(tacked.state.tacks!.a.length + 10);
  }, 600_000);
});
