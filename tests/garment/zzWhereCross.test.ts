import { it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { refineDrape } from "@/lib/garment/refineDrape";
import { settleGarment } from "@/lib/garment/settleGarment";
import { sewnGarmentOf } from "@/lib/garment/sewnGarmentOf";
import { wearerOf } from "@/lib/garment/wearerOf";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import type { DrapeRequest } from "@/types/drape";
import { garmentCrossings } from "./garmentCrossings";

const female = { kind: "body", gender: "female", display: "full", pose: "relaxed" } as const;
it.each([
  ["vneck", { spec: { ...DEFAULT_SPEC, style: { ...DEFAULT_SPEC.style, fit: "slim", neckline: "vneck" } }, fabric: "jersey", mannequin: female }],
  ["dress", { spec: applyGarmentKind(DEFAULT_SPEC, "dress"), fabric: "silk", mannequin: female }],
] as [string, DrapeRequest][])("%s", (name, request) => {
  const settled = settleGarment(request);
  console.log(`CROSS ${name} coarse: ${garmentCrossings(settled.state.positions, settled.mesh.triangles)}`);
  const wearer = wearerOf(request.spec, request.mannequin);
  const fine = refineDrape(sewnGarmentOf(request.spec, wearer), settled.state, wearer, request.fabric);
  const p = fine.state.positions, m = fine.mesh;
  const spots: string[] = [];
  garmentCrossings(p, m.triangles, ([a], t) => {
    const v = m.triangles[t];
    spots.push(`(${[0, 1, 2].map((k) => p[a * 3 + k].toFixed(2)).join(",")}) rib ${m.isRib[a]}/${m.isRib[v]} bodice ${m.isBodice[a]}/${m.isBodice[v]}`);
  });
  console.log(`CROSS ${name} fine ${spots.length}: ${spots.join(" | ")}`);
}, 300000);
