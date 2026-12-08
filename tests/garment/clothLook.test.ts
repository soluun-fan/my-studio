import { describe, expect, it } from "vitest";
import { drapedPartGeometry } from "@/app/(main)/studio/_features/drapedPartGeometry";
import { drawClothDetail } from "@/app/(main)/studio/_features/drawClothDetail";
import { drawFabric } from "@/app/(main)/studio/_features/drawFabric";
import { garmentFrame } from "@/app/(main)/studio/_features/garmentFrame";
import { printShareAt } from "@/app/(main)/studio/_features/printShareAt";
import { roundedParts } from "@/app/(main)/studio/_features/roundedParts";
import { savedDesignSchema } from "@/app/(main)/studio/_features/savedDesignSchema";
import { viewerCameraPose } from "@/app/(main)/studio/_features/viewerCameraPose";
import { FABRIC_PRINTS } from "@/lib/cloth/fabricPrints";
import { DEFAULT_SPEC, DRAPE_PARTICLE_DISTANCE, FABRIC_TILE_MM, GARMENT_KINDS, VIEWER } from "@/lib/constants";
import { cutGarment } from "@/lib/garment/cutGarment";
import { designGarment } from "@/lib/garment/designGarment";
import { drapedParts } from "@/lib/garment/drapedParts";
import { wearerOf } from "@/lib/garment/wearerOf";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftPattern } from "@/lib/pattern/draftPattern";

const mannequin = buildMannequin(wearerOf(DEFAULT_SPEC, { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" }));
const design = designGarment(DEFAULT_SPEC, draftPattern(DEFAULT_SPEC), mannequin);
const cut = cutGarment(design, DRAPE_PARTICLE_DISTANCE);
// Any shape will do: seams stay closed whatever it is.
const positions = Float64Array.from({ length: cut.sewnCount * 3 }, (_, i) => Math.sin(i * 12.9898) * 0.2);
const parts = drapedParts(design, cut, positions);

describe("cloth looks sewn (2026-12-09)", () => {
  it("every piece knows its seams; all but the neckband have a hem; free edges have a lip", () => {
    parts.forEach((part) => {
      const points = part.position.length / 3, gaps = (column: number) => Array.from({ length: points }, (_, v) => part.trim.lines[v * 4 + column]);
      expect(part.trim.lines.length).toBe(points * 4);
      expect(Math.min(...gaps(0))).toBeLessThan(1e-6);
      expect(Math.min(...gaps(2)) < 1e-6).toBe(part.key !== "neckband");
      expect(part.trim.freeEdges.length).toBeGreaterThan(10);
      const geometry = drapedPartGeometry(part);
      expect(geometry.getAttribute("position").count).toBe(points + part.trim.freeEdges.length * 2);
      expect(geometry.hasAttribute("color")).toBe(false);
    });
  });

  it("rounding off the facets keeps the simulated points and leaves no gap along a seam", () => {
    const rounded = roundedParts(parts);
    rounded.forEach((part, k) => expect(part.position.slice(0, parts[k].position.length)).toEqual(parts[k].position));
    const spots = new Map<string, number>();
    const key = (position: number[], v: number) => [0, 1, 2].map((axis) => Math.round(position[v * 3 + axis] * 1e7)).join();
    // A seam's points, old and new, are found in two pieces; an unmatched one would be a hole.
    rounded.forEach((part) => new Set(part.index).forEach((v) => spots.set(key(part.position, v), (spots.get(key(part.position, v)) ?? 0) + 1)));
    const free = new Set(rounded.flatMap((part) => part.trim.freeEdges.map((v) => key(part.position, v))));
    for (const part of rounded) {
      const uses = new Map<string, number>();
      for (let t = 0; t < part.index.length; t += 3) for (let c = 0; c < 3; c++) {
        const [a, b] = [part.index[t + c], part.index[t + ((c + 1) % 3)]].sort((one, other) => one - other);
        uses.set(`${a}-${b}`, (uses.get(`${a}-${b}`) ?? 0) + 1);
      }
      const border = [...uses].filter(([, count]) => count === 1).flatMap(([edge]) => edge.split("-").map(Number));
      for (const v of border) expect(free.has(key(part.position, v)) || spots.get(key(part.position, v))! > 1).toBe(true);
    }
  });
});

describe("hems are turned to the inside (2026-12-09: the fold was drawn on the face, like a cuff turned up)", () => {
  const shader = { vertexShader: "", fragmentShader: "#include <bumpmap_pars_fragment>" } as Parameters<typeof drawClothDetail>[0];
  drawClothDetail(shader);
  // The shader's own arithmetic, read as JavaScript.
  const code = shader.fragmentShader.slice(shader.fragmentShader.indexOf("float dent("))
    .replace(/float (\w+)\(([^)]*)\) \{/g, (_, name: string, inputs: string) => `function ${name}(${inputs.replace(/(float|vec2|vec4) /g, "")}) {`).replace(/float (\w+) =/g, "const $1 =");
  const smoothstep = (from: number, to: number, x: number) => { const t = Math.min(1, Math.max(0, (x - from) / (to - from))); return t * t * (3 - 2 * t); };
  const mix = (a: number, b: number, share: number) => a + (b - a) * share;
  const relief = new Function("smoothstep", "mix", "exp", "sin", "max", `${code}; return relief;`)(smoothstep, mix, Math.exp, Math.sin, Math.max) as
    (trim: { x: number; y: number; z: number; w: number }, wide: number, steady: { x: number; y: number }, inside: number) => number;
  const height = (hem: number, inside: number) => relief({ x: 0.06, y: 0, z: hem, w: 0 }, 0.0003, { x: 0, y: 0 }, inside);

  it("the end of the turned-up cloth is a step inside the garment and does not show outside", () => {
    expect(height(0.0235, 1) - height(0.03, 1)).toBeGreaterThan(0.0002);
    expect(height(0.005, 1) - height(0.03, 1)).toBeGreaterThan(0.0004);
    for (let hem = 0; hem < 0.05; hem += 0.0005) expect(height(hem, 0)).toBeLessThanOrEqual(height(0.05, 0) + 1e-6);
  });
});

describe("patterned cloth", () => {
  it.each(FABRIC_PRINTS)("%s repeats without a break where tiles meet, and stays between its two colours", (print) => {
    for (let k = 0; k < 400; k++) {
      const u = (k * 7.31) % FABRIC_TILE_MM, v = (k * 3.77) % FABRIC_TILE_MM, share = printShareAt(print, u, v);
      expect(share).toBeGreaterThanOrEqual(0);
      expect(share).toBeLessThanOrEqual(1);
      expect(printShareAt(print, u, 0.001)).toBeCloseTo(printShareAt(print, u, FABRIC_TILE_MM - 0.001), 1);
    }
  });

  it("plain cloth shows nothing of the second colour", () => {
    const red = drawFabric("poplin", { hex: "#ffffff", print: "plain", printHex: "#ff0000" }), blue = drawFabric("poplin", { hex: "#ffffff", print: "plain", printHex: "#0000ff" });
    expect(Buffer.from(red.color.buffer).equals(Buffer.from(blue.color.buffer))).toBe(true);
  });

  it("a design saved before there were patterns still opens, as plain cloth", () => {
    expect(savedDesignSchema.parse({ spec: DEFAULT_SPEC, fabricHex: "#283552" })).toMatchObject({ fabricHex: "#283552", print: "plain", printHex: null });
  });
});

describe("the garment fills the picture", () => {
  it.each(GARMENT_KINDS.flatMap((kind) => [0.7, 1, 1.6].map((aspect) => [kind, aspect] as const)))("%s, picture %f times as wide as high", (kind, aspect) => {
    const frame = garmentFrame(applyGarmentKind(DEFAULT_SPEC, kind), "body");
    const { position, target, fov } = viewerCameraPose("front", frame, false, null, aspect);
    const high = 2 * position.distanceTo(target) * Math.tan((fov * Math.PI) / 360);
    const shown = frame.topY + frame.headroom - frame.bottomY;
    expect(high).toBeGreaterThan(shown);
    expect(high * aspect).toBeGreaterThan(frame.width * 0.99);
    // Either its height or its width decides; neither leaves half the picture empty as before.
    expect(Math.max(shown / high, frame.width / (high * aspect))).toBeGreaterThan(0.75);
    expect(fov).toBeLessThanOrEqual(VIEWER.fov);
  });
});

describe("the dress form is smooth below the hips (2026-12-09: it had stripes and two ragged creases in front)", () => {
  it.each(["male", "female"] as const)("%s", (gender) => {
    const { surface: { positions: points }, landmarks, bottomEnd } = buildMannequin(wearerOf(DEFAULT_SPEC, { kind: "form", gender, display: "torso", pose: "relaxed" }));
    const rings = new Map<string, [number, number][]>();
    for (let v = 0; v < points.length; v += 3) {
      if (points[v + 1] > landmarks.hipY - 0.06 || points[v + 1] < bottomEnd!.y + 0.02) continue;
      const level = points[v + 1].toFixed(6);
      rings.set(level, [...(rings.get(level) ?? []), [Math.atan2(points[v] - bottomEnd!.x, points[v + 2] - bottomEnd!.z), Math.hypot(points[v] - bottomEnd!.x, points[v + 2] - bottomEnd!.z)]]);
    }
    expect(rings.size).toBeGreaterThan(3);
    for (const ring of rings.values()) {
      ring.sort((a, b) => a[0] - b[0]);
      // Against the middle of its neighbours no point stands out or sinks in by more than a millimetre (it was 12).
      for (let k = 1; k < ring.length - 1; k++) expect(Math.abs(ring[k][1] - (ring[k - 1][1] + ring[k + 1][1]) / 2)).toBeLessThan(0.001);
    }
  }, 60000);
});
