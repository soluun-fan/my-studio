import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { LiveCloth } from "@/lib/garment/LiveCloth";
import { wearerOf } from "@/lib/garment/wearerOf";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { meshOfMannequin } from "@/lib/mannequin/meshOfMannequin";
import type { LiveFrame, LivePart } from "@/types/live";
import type { MannequinGender } from "@/types/garment3d";

/** Substeps between looks while the cloth falls, and more than it ever needs to settle. */
const LOOK_EVERY = 90;
const PLENTY = 360 * 8;

/** Front-facing body points (seen from the front) that lie in front of the drawn front piece: the body showing through it. */
function showingThrough(front: LivePart, { positions: cloth }: LiveFrame, body: Float32Array): { covered: number; through: string[] } {
  const through: string[] = [];
  let covered = 0;
  for (let v = 0; v < body.length / 3; v++) {
    const x = body[v * 3], y = body[v * 3 + 1], z = body[v * 3 + 2];
    if (z < 0.02) continue;
    for (let t = 0; t < front.index.length; t += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => (front.first + front.index[t + k]) * 3);
      const d = (cloth[b + 1] - cloth[c + 1]) * (cloth[a] - cloth[c]) + (cloth[c] - cloth[b]) * (cloth[a + 1] - cloth[c + 1]);
      if (Math.abs(d) < 1e-12) continue;
      const la = ((cloth[b + 1] - cloth[c + 1]) * (x - cloth[c]) + (cloth[c] - cloth[b]) * (y - cloth[c + 1])) / d;
      const lb = ((cloth[c + 1] - cloth[a + 1]) * (x - cloth[c]) + (cloth[a] - cloth[c]) * (y - cloth[c + 1])) / d;
      if (la < 0 || lb < 0 || la + lb > 1) continue;
      covered++;
      const clothZ = la * cloth[a + 2] + lb * cloth[b + 2] + (1 - la - lb) * cloth[c + 2];
      if (z > clothZ) through.push(`${x.toFixed(3)},${y.toFixed(3)} by ${((z - clothZ) * 1000).toFixed(1)} mm`);
      break;
    }
  }
  return { covered, through };
}

// 2026-12-15: two dark dots showed through a live tee's chest. The coarse cloth's flat triangles cut under the bust points,
// which the body's 1 cm distance grid also rounds off, so the drawn body came through by up to 0.9 mm (`standOffBody`).
describe.each<MannequinGender>(["female", "male"])("live tee on a %s body", (gender) => {
  it("never shows the body through its front, falling or at rest", () => {
    const wearer = wearerOf(DEFAULT_SPEC, { kind: "body", gender, display: "full", pose: "relaxed" });
    const mesh = meshOfMannequin(buildMannequin(wearer));
    const cloth = new LiveCloth({ spec: DEFAULT_SPEC, fabric: "jersey", wearer, body: mesh, relaxed: mesh });
    let body = cloth.frame().body!;
    const seen: string[] = [];
    for (let step = 0; step < PLENTY && cloth.phase !== "still"; step++) {
      cloth.step();
      if (step % LOOK_EVERY !== 0 || cloth.phase === "sewing") continue;
      const frame = cloth.frame();
      if (frame.body) body = frame.body;
      seen.push(...showingThrough(cloth.parts[0], frame, body).through);
    }
    const frame = cloth.frame();
    const atRest = showingThrough(cloth.parts[0], frame, frame.body ?? body);
    expect(cloth.phase).toBe("still");
    expect(atRest.covered).toBeGreaterThan(500);
    expect(atRest.through).toEqual([]);
    expect(seen).toEqual([]);
  }, 180000);
});
