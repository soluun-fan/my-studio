import { describe, expect, it } from "vitest";
import { libraryEntries, type LibraryTab } from "@/app/(main)/studio/_features/libraryEntries";
import { libraryItemSchema } from "@/app/(main)/studio/_features/libraryItemSchema";
import { DEFAULT_SPEC } from "@/lib/constants";
import { getDictionary } from "@/lib/i18n/getDictionary";
import type { MannequinSettings } from "@/types/garment3d";

const mannequin: MannequinSettings = { kind: "body", gender: "female", display: "full", pose: "walking" };
const state = { spec: DEFAULT_SPEC, material: "denim" as const, mannequin, colour: "#336699", recent: [] };

describe("the Library (A4)", () => {
  it("offers garments, avatars, poses and fabrics, each named in both languages, and marks what is in use", () => {
    for (const locale of ["en", "mn"] as const) {
      const t = getDictionary(locale);
      for (const tab of ["garments", "avatars", "poses", "fabrics"] as LibraryTab[]) {
        const entries = libraryEntries(tab, state, t);
        expect(entries.length).toBeGreaterThan(0);
        for (const entry of entries) expect(entry.label).toBeTruthy();
      }
    }
    const t = getDictionary("en");
    expect(libraryEntries("garments", state, t).find((entry) => entry.isCurrent)?.id).toBe("garment-tee");
    expect(libraryEntries("poses", state, t).find((entry) => entry.isCurrent)?.id).toBe("pose-walking");
    expect(libraryEntries("fabrics", state, t).find((entry) => entry.isCurrent)?.id).toBe("fabric-denim");
    expect(libraryEntries("trims", state, t)).toEqual([]);
  });

  it("drapes garment thumbnails the same way whatever the avatar's pose or the garment's fabric, so they are drawn once", () => {
    const t = getDictionary("en");
    const first = libraryEntries("garments", state, t).map((entry) => entry.thumbnail?.request);
    const later = libraryEntries("garments", { ...state, material: "silk", mannequin: { ...mannequin, pose: "crossed", kind: "form" } }, t).map((entry) => entry.thumbnail?.request);
    expect(later).toEqual(first);
  });

  it("loads only what a Library card can carry when something is dropped", () => {
    for (const entry of libraryEntries("garments", state, getDictionary("en"))) expect(libraryItemSchema.safeParse(entry.item).success).toBe(true);
    expect(libraryItemSchema.safeParse({ type: "garment", garment: "spacesuit" }).success).toBe(false);
    expect(libraryItemSchema.safeParse({ type: "fabric", fabric: "denim" }).success).toBe(true);
    expect(libraryItemSchema.safeParse("hello").success).toBe(false);
  });
});
