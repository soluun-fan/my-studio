import { assignPieceFabrics } from "@/lib/garment/assignPieceFabrics";
import { drapeRequestSchema } from "@/app/(main)/studio/_features/drapeRequestSchema";
import { fabricLibrarySchema } from "@/app/(main)/studio/_features/fabricLibrarySchema";
import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { DEFAULT_SPEC } from "@/lib/constants";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { wearerOf } from "@/lib/garment/wearerOf";
import { designGarment } from "@/lib/garment/designGarment";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { cutGarment } from "@/lib/garment/cutGarment";
import { clothOf } from "@/lib/garment/clothOf";
import { arrangePieces } from "@/lib/garment/arrangePieces";
import { createDrapeState } from "@/lib/drape/createDrapeState";

const body = buildMannequin(wearerOf(DEFAULT_SPEC, { kind: "body", gender: "male", display: "full", pose: "relaxed" }));
const design = designGarment(DEFAULT_SPEC, draftPattern(DEFAULT_SPEC), body);
const cut = cutGarment(design, 0.02), positions = arrangePieces(design, cut, body);
const state = createDrapeState(clothOf(design, cut, positions, true), FABRIC_PRESETS.jersey);
const hash = createHash("sha256");
for (const array of [state.positions, state.inverseMass, state.hinges.compliance, state.grain.compliance, state.grain.limit, state.tethers.rest]) hash.update(new Uint8Array(array.buffer));
describe("per-piece fabric physics", () => {
  it("keeps the unassigned tee bit-identical to the pre-assignment solver", () => {
    expect(hash.digest("hex")).toBe("6bc22098a8bcb884f92440e3f8f7113b7098a16b331308437bb5073220ec417f");
  });
  it("an assigned denim sleeve has greater mass, rigidity and grain stiffness than jersey", () => {
    const assigned = assignPieceFabrics(design, { sleeve: { fabric: "denim" } });
    const mesh = clothOf(assigned, cut, positions, true), mixed = createDrapeState(mesh, FABRIC_PRESETS.jersey);
    const sleeve = cut.panels[design.pieces.findIndex((p) => p.key === "sleeveLeft")];
    const inside = Array.from(sleeve.particleOf).find((v) => !mesh.isSeam[v] && mesh.layers[v] === 1)!;
    expect(mixed.inverseMass[inside]).toBeLessThan(state.inverseMass[inside]);
    const hinge = Array.from(mixed.hinges.a).findIndex((a, k) => a === inside && !mesh.isSeam[mixed.hinges.b[k]]);
    expect(hinge).toBeGreaterThanOrEqual(0);
    expect(mixed.hinges.compliance[hinge]).toBeLessThan(state.hinges.compliance[hinge]);
    const triangle = Array.from(mesh.triangleFabric!).findIndex((id) => id > 0);
    expect(mixed.grain.compliance[triangle * 3]).toBeLessThan(state.grain.compliance[triangle * 3]);
    expect(mixed.grain.limit[triangle * 2]).toBe(FABRIC_PRESETS.denim.weftLimit);
    expect(mixed.tethers).toEqual(state.tethers);
    expect(mixed.fabric.damping).toBe(FABRIC_PRESETS.jersey.damping);
  });
  it("sewing still uses jersey on assigned pieces", () => {
    const assigned = assignPieceFabrics(design, { sleeve: { fabric: "denim" } });
    const plain = createDrapeState(clothOf(design, cut, positions, false), FABRIC_PRESETS.jersey, cut.threads);
    const mixed = createDrapeState(clothOf(assigned, cut, positions, false), FABRIC_PRESETS.jersey, cut.threads);
    expect(mixed.inverseMass).toEqual(plain.inverseMass);
    expect(mixed.hinges.compliance).toEqual(plain.hinges.compliance);
    expect(mixed.grain.compliance).toEqual(plain.grain.compliance);
  });
  it("checks assignments and tuning on the server and rejects dangling saved references", () => {
    const request = { spec: DEFAULT_SPEC, fabric: "jersey", mannequin: { kind: "body", gender: "male", display: "full", pose: "relaxed" } };
    expect(drapeRequestSchema.safeParse({ ...request, pieceFabrics: { sleeve: { fabric: "denim", tuning: { gsm: 400 } } } }).success).toBe(true);
    expect(drapeRequestSchema.safeParse({ ...request, pieceFabrics: { invalid: { fabric: "denim" } } }).success).toBe(false);
    expect(drapeRequestSchema.safeParse({ ...request, pieceFabrics: { sleeve: { fabric: "denim", tuning: { gsm: -1 } } } }).success).toBe(false);
    expect(fabricLibrarySchema.safeParse({ main: { fabric: "jersey" }, additional: [], assignments: { sleeve: "missing" } }).success).toBe(false);
  });
});
