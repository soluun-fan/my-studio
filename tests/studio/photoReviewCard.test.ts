import { describe, expect, it, vi } from "vitest";
import { photoChoice } from "@/app/(main)/studio/_features/photoChoice";
import { reviewChoices } from "@/app/(main)/studio/_features/reviewChoices";
import { DEFAULT_SPEC } from "@/lib/constants";
import type { GarmentSpec } from "@/types/pattern";

describe("photo review card: choices changed in place", () => {
  it("offers a tee only the necklines it drafts, a dress all, and no picker for lengths", () => {
    expect(reviewChoices("neckline", "tee", "crew")).toEqual(["crew", "vneck"]);
    expect(reviewChoices("neckline", "dress", "boat")).toContain("offShoulder");
    expect(reviewChoices("length", "tee", 70)).toBeNull();
  });

  it("keeps a fabric outside the five feels offered, first", () => {
    expect(reviewChoices("fabric", "tee", "linen")?.[0]).toBe("linen");
    expect(reviewChoices("fabric", "tee", "denim")).toHaveLength(5);
  });

  it("applies each field through the studio's own setters", () => {
    let spec: GarmentSpec = DEFAULT_SPEC;
    const setSpec = vi.fn((change: GarmentSpec | ((current: GarmentSpec) => GarmentSpec)) => { spec = typeof change === "function" ? change(spec) : change; });
    const setMaterial = vi.fn(), changeDye = vi.fn();
    const choose = photoChoice({ setSpec, setMaterial, changeDye, dyeHex: "#ffffff" });
    choose("fit", "slim");
    choose("neckline", "vneck");
    choose("fabric", "chiffon");
    choose("print", "stripes");
    expect(spec.style).toMatchObject({ fit: "slim", neckline: "vneck" });
    expect(setMaterial).toHaveBeenCalledWith("chiffon");
    expect(changeDye).toHaveBeenCalledWith({ print: "stripes" });
  });
});
