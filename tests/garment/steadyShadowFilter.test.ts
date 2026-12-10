import { ShaderChunk } from "three";
import { describe, expect, it } from "vitest";
import { steadyShadowFilter } from "@/app/(main)/studio/_features/steadyShadowFilter";

// 2026-12-10: three.js turns its soft-shadow samples by a per-pixel noise. Unblended, it drew a grid of dots on every tee.
describe("the viewer's soft shadows", () => {
  it("sample one fixed disk at every pixel, with no per-pixel noise", () => {
    expect(ShaderChunk.shadowmap_pars_fragment).toContain("vogelDiskSample( 4, 5, phi )");
    expect(steadyShadowFilter()).toBe(true);
    expect(ShaderChunk.shadowmap_pars_fragment).not.toContain("vogelDiskSample( 4, 5, phi )");
    expect(steadyShadowFilter()).toBe(true);
  });
});
