import { it } from "vitest";
import { DEFAULT_SPEC, DRAPE_FINE_BEND_PASSES, DRAPE_FINE_GRAIN_PASSES, DRAPE_FINE_SECONDS, DRAPE_PARTICLE_DISTANCE, DRAPE_SECONDS, DRAPE_SUBSTEP } from "@/lib/constants";
import { stepDrape } from "@/lib/drape/stepDrape";
import { hashTriangles } from "@/lib/drape/hashTriangles";
import { untangle } from "@/lib/drape/untangle";
import { collideWithForm } from "@/lib/cloth/collideWithForm";
import { startFirmContact } from "@/lib/drape/startFirmContact";
import { carryOver } from "@/lib/garment/carryOver";
import { cutGarment } from "@/lib/garment/cutGarment";
import { faceOutward } from "@/lib/garment/faceOutward";
import { fineSpacing } from "@/lib/garment/fineSpacing";
import { prepareFall } from "@/lib/garment/prepareFall";
import { requestWearer } from "@/lib/garment/requestWearer";
import { settleGarment } from "@/lib/garment/settleGarment";
import { sewnGarmentOf } from "@/lib/garment/sewnGarmentOf";
import { tunedFabric } from "@/lib/cloth/tunedFabric";
import type { DrapeState } from "@/types/drape";
import { garmentCrossings } from "./garmentCrossings";

const SLEEVE = Number(process.env.SLEEVE ?? 58), PRE = Number(process.env.PRE ?? 0);
const say = (line: string) => process.stdout.write(`PROBE ${line}\n`);
const look = (state: DrapeState, label: string) => {
  const p = state.positions, ys: number[] = [];
  const n = garmentCrossings(p, state.contact.triangles, ([a]) => ys.push(Math.round(p[a * 3 + 1] * 100)));
  say(`${label} t=${state.elapsed.toFixed(2)} crossings=${n} tangled=${state.contact.isTangled} firm=${state.contact.isFirm} ys=${[...new Set(ys)].sort((a, b) => a - b).join(",")}`);
};

it("probe sleeve", () => {
  const spec = { ...DEFAULT_SPEC, measurements: { ...DEFAULT_SPEC.measurements, sleeve: SLEEVE }, style: { ...DEFAULT_SPEC.style, hasCuffs: true } };
  const request = { spec, fabric: "jersey", mannequin: { kind: "body", gender: "female", display: "full", pose: "relaxed" } } as const;
  const wearer = requestWearer(request);
  let next = 0;
  const coarse = settleGarment(request, () => undefined);
  look(coarse.state, "coarse end");
  const sewn = sewnGarmentOf(spec, wearer);
  const cut = cutGarment(sewn.design, fineSpacing(sewn.cut.looseCount, DRAPE_PARTICLE_DISTANCE), sewn.fineness);
  const loose = new Float64Array(cut.looseCount * 3);
  cut.panels.forEach((panel, k) => carryOver(panel, sewn.cut.panels[k], coarse.positions, loose, cut.first[k]));
  faceOutward(cut, loose, sewn.design.pieces);
  const { state, formAt } = prepareFall({ ...sewn, cut }, loose, wearer, { main: tunedFabric("jersey", undefined), pieces: undefined, contacts: undefined, trims: undefined });
  const form = formAt(DRAPE_SECONDS);
  state.bendPasses = DRAPE_FINE_BEND_PASSES;
  state.grainPasses = DRAPE_FINE_GRAIN_PASSES;
  look(state, "fine start");
  let rounds = 0;
  for (; rounds < PRE; rounds++) {
    if (process.env.BODY) {
      let moved = 0;
      const p = state.positions;
      for (let v = 0; v < state.inverseMass.length; v++) {
        if (state.inverseMass[v] === 0) continue;
        const was = p[v * 3] + p[v * 3 + 1] + p[v * 3 + 2];
        collideWithForm(p, v * 3, form, state.isBodice[v] === 1);
        state.previous.set(p.subarray(v * 3, v * 3 + 3), v * 3);
        if (Math.abs(p[v * 3] + p[v * 3 + 1] + p[v * 3 + 2] - was) > 1e-6) moved++;
      }
      if (rounds < 3) say(`body pass ${rounds} moved ${moved}`);
    }
    hashTriangles(state.positions, state.contact.triangles, state.contact);
    untangle(state);
    if (!state.contact.isTangled) break;
    if (rounds % 50 === 49) look(state, `pre ${rounds + 1}`);
  }
  if (PRE) look(state, `after pre ${rounds}`);
  if (process.env.FIRM && !state.contact.isTangled) startFirmContact(state.contact);
  while (state.elapsed < DRAPE_FINE_SECONDS) {
    stepDrape(state, form, DRAPE_SUBSTEP);
    if (state.elapsed >= next || state.elapsed < 0.003) { look(state, "fine"); next += DRAPE_FINE_SECONDS / 10; }
  }
  look(state, "fine end");
  const { ringStart, ringList, ringNearest, own } = state.contact as unknown as { ringStart: Uint32Array; ringList: Uint32Array; ringNearest: Uint32Array; own: number };
  const isNear = (v: number, other: number) => { for (let k = ringStart[v]; k < ringStart[v] + ringNearest[v]; k++) if (ringList[k] === other) return true; return false; };
  const tri = state.contact.triangles;
  let near = 0, far = 0;
  const panelOf = new Int32Array(own).fill(-1);
  cut.panels.forEach((panel, k) => panel.particleOf.forEach((v) => { if (panelOf[v] < 0) panelOf[v] = k; }));
  const pairs = new Map<string, number>();
  garmentCrossings(state.positions, tri, ([a, b], t) => {
    const corners = [tri[t], tri[t + 1], tri[t + 2]];
    if ([a, b].some((e) => corners.some((c) => isNear(e, c)))) near++; else far++;
    const key = `${cut.panels[panelOf[a]]?.key ?? panelOf[a]}>${cut.panels[panelOf[corners[0]]]?.key ?? panelOf[corners[0]]}`;
    pairs.set(key, (pairs.get(key) ?? 0) + 1);
  });
  say(`end crossings near(crease) ${near} far ${far} pairs ${JSON.stringify([...pairs])}`);
}, 1800000);
