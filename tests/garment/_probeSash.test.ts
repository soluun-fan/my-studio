import { it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { drapedParts } from "@/lib/garment/drapedParts";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { withBelt } from "@/lib/trims/withBelt";
import type { FreePiece } from "@/types/freePiece";
import { garmentCrossings } from "./garmentCrossings";
import { settleDressedOver } from "./settleDressedOver";

const MANNEQUIN = { kind: "form", gender: "female", display: "torso", pose: "relaxed" } as const;
const UP = Number(process.env.UP ?? 0), OUT = Number(process.env.OUT ?? 0.03), H = Number(process.env.H ?? 7);
const loop = (id: FreePiece["id"]): FreePiece => ({ id, name: "Loop", cut: "single", grainAngle: 0, allowance: 0, dressedLast: true, start: { x: 0, y: 0 },
  outline: [{ kind: "line", to: { x: 1.5, y: 0 } }, { kind: "line", to: { x: 1.5, y: H } }, { kind: "line", to: { x: 0, y: H } }, { kind: "line", to: { x: 0, y: 0 } }] });
it("probe", () => {
  const sash = withBelt(DEFAULT_SPEC, "sash", { x: 200, y: 10 }, "Sash")!;
  const spec = { ...sash.spec, freePieces: [...sash.spec.freePieces!, loop("free-2"), loop("free-3")],
    arrangement: { ...sash.spec.arrangement, "free-2": { point: "trunk.left.waist", out: OUT, up: UP }, "free-3": { point: "trunk.right.waist", out: OUT, up: UP } } } as typeof DEFAULT_SPEC;
  const pin = (y: number) => ({ at: { x: 0.75, y }, to: { avatar: true as const }, strength: 1 });
  const request = { spec, fabric: "jersey" as const, mannequin: MANNEQUIN, pieceContacts: { "free-1": sash.contact, "free-2": { layer: 2, tacks: [pin(0), pin(H)] }, "free-3": { layer: 2, tacks: [pin(0), pin(H)] } } };
  const { over, innerCount, positions, triangles, wearer } = settleDressedOver(request);
  const { landmarks } = buildMannequin(wearer);
  const belt = drapedParts(over.design, over.cut, over.positions).find(({ key }) => key === "free-1")!.position;
  const ys = Array.from(belt).filter((_, k) => k % 3 === 1), middle = ys.reduce((a, b) => a + b, 0) / ys.length;
  const where = new Map<string, number>(), who = (v: number) => (v < innerCount ? "tee" : "outer");
  const n = garmentCrossings(positions, triangles, ([v], t) => { const k = `${who(v)}>${who(triangles[t])}`; where.set(k, (where.get(k) ?? 0) + 1); });
  console.log("SASH up", UP, "out", OUT, "drop cm", ((landmarks.waistY - middle) * 100).toFixed(1), "crossings", n, JSON.stringify([...where]));
}, 900000);
