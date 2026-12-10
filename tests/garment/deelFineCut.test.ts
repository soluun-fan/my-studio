import { describe, expect, it } from "vitest";
import { DRAPE_FINE_DISTANCE } from "@/lib/constants";
import { DEEL_DEMO_INPUT } from "@/lib/deel/deelDemoInput";
import { deelSpecOf } from "@/lib/deel/deelSpecOf";
import { cutGarment } from "@/lib/garment/cutGarment";
import { sewnGarmentOf } from "@/lib/garment/sewnGarmentOf";
import { wearerOf } from "@/lib/garment/wearerOf";

// The server cuts every garment again at DRAPE_FINE_DISTANCE (refineDrape); the deel's straight collar base once failed there,
// so the deel could never be put on the mannequin.
describe("deel cut fine for the final drape", () => {
  const spec = deelSpecOf(DEEL_DEMO_INPUT, 76);
  const { design } = sewnGarmentOf(spec, wearerOf(spec, { kind: "body", gender: "female", display: "full", pose: "relaxed" }));
  const cut = cutGarment(design, DRAPE_FINE_DISTANCE);

  it("meshes every piece, the collar included", () => {
    expect(cut.panels.map((panel) => panel.key)).toContain("deelCollar");
    for (const panel of cut.panels) expect(panel.triangles.length).toBeGreaterThan(0);
  });

  it("keeps every outline edge of the collar in its mesh", () => {
    const k = cut.panels.findIndex((panel) => panel.key === "deelCollar");
    const { triangles } = cut.panels[k];
    const sides = new Set<string>();
    for (let t = 0; t < triangles.length; t += 3) {
      for (let s = 0; s < 3; s++) {
        const [a, b] = [triangles[t + s], triangles[t + ((s + 1) % 3)]];
        sides.add(a < b ? `${a},${b}` : `${b},${a}`);
      }
    }
    const outline = Object.values(cut.edges[k]).flatMap((edge) => edge.slice(1).map((b, i) => [edge[i], b]));
    const missing = outline.filter(([a, b]) => a !== b && !sides.has(a < b ? `${a},${b}` : `${b},${a}`));
    expect(missing).toEqual([]);
  });
});
