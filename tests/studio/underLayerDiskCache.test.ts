import { mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { UnderLayerDiskCache } from "@/app/(main)/studio/_features/UnderLayerDiskCache";
import type { UnderLayers } from "@/types/outfit";

// An outfit's under-layers kept on disk between drape requests: given back to the bit, the oldest dropped, a bad file a miss.
const folders: string[] = [];
const cacheIn = (most = 4) => { const root = mkdtempSync(path.join(tmpdir(), "under-")); folders.push(root); return { root, cache: new UnderLayerDiskCache(root, "build-1", most) }; };
const below = (seed: number): UnderLayers => ({
  layers: [[]],
  worn: { key: `worn-${seed}`, positions: Float64Array.from([seed + 0.1, -0, 1 / 3, Math.PI * 1e-7]), triangles: Uint32Array.from([0, 1, 2]), isBelow: true },
});
afterEach(() => { for (const root of folders.splice(0)) rmSync(root, { recursive: true, force: true }); });

describe("UnderLayerDiskCache", () => {
  it("gives the worn cloth back to the bit, negative zero too", () => {
    const { cache } = cacheIn();
    cache.write("a", below(1));
    const back = cache.read("a")!;
    expect(back.worn!.key).toBe("worn-1");
    expect(back.worn!.isBelow).toBe(true);
    expect(Object.is(back.worn!.positions[1], -0)).toBe(true);
    expect(Array.from(back.worn!.positions)).toEqual(Array.from(below(1).worn!.positions));
    expect(back.worn!.triangles).toBeInstanceOf(Uint32Array);
    expect(cache.read("b")).toBeNull();
  });

  it("keeps at most so many, and a file it cannot read is a miss", () => {
    const { root, cache } = cacheIn(2);
    ["a", "b", "c"].forEach((key, k) => cache.write(key, below(k)));
    const [folder] = readdirSync(root);
    expect(readdirSync(path.join(root, folder)).filter((name) => name.endsWith(".json"))).toHaveLength(2);
    for (const name of readdirSync(path.join(root, folder))) writeFileSync(path.join(root, folder, name), "{");
    expect(cache.read("c")).toBeNull();
  });

  it("clears another build's layers on first use", () => {
    const { root, cache } = cacheIn();
    cache.write("a", below(1));
    const other = new UnderLayerDiskCache(root, "build-2", 4);
    expect(other.read("a")).toBeNull();
    expect(readdirSync(root)).toHaveLength(1);
  });
});
