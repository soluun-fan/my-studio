import { describe, expect, it } from "vitest";
import { fabricSurfaceGrid } from "@/app/(main)/studio/_features/fabricSurfaceGrid";
import { FABRIC_TEXTURE_PX, FABRIC_TILE_MM } from "@/lib/constants";

const BLOCK = 64;
const spreadOf = (values: number[]) => { const mean = values.reduce((sum, value) => sum + value, 0) / values.length; return (Math.max(...values) - Math.min(...values)) / mean; };

describe("a fabric's tile does not show as a grid over the garment (2026-12-09: linen and wool did, 64 mm apart)", () => {
  // Before the fix: linen's 4 mm patches differed by 13% and its stripes by 8%, wool's patches by 10%, denim's stripes by 12%.
  it.each(["linen", "flannel", "twill", "knit"] as const)("%s: no patch or streak stands out from the rest of the tile", (weave) => {
    const { tone } = fabricSurfaceGrid(weave), size = FABRIC_TEXTURE_PX, blocks = size / BLOCK;
    expect((BLOCK * FABRIC_TILE_MM) / size).toBe(4);
    const patches = new Array<number>(blocks * blocks).fill(0), columns = new Array<number>(blocks * 2).fill(0), rows = new Array<number>(blocks * 2).fill(0);
    tone.forEach((value, i) => {
      const x = i % size, y = Math.floor(i / size);
      patches[Math.floor(y / BLOCK) * blocks + Math.floor(x / BLOCK)] += value;
      columns[Math.floor((x * 2) / BLOCK)] += value;
      rows[Math.floor((y * 2) / BLOCK)] += value;
    });
    expect(spreadOf(patches)).toBeLessThan(0.06);
    expect(spreadOf(columns)).toBeLessThan(0.03);
    expect(spreadOf(rows)).toBeLessThan(0.03);
  });
});
