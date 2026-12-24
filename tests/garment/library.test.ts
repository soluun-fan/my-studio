import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { libraryEntries, type LibraryTab } from "@/app/(main)/studio/_features/libraryEntries";
import { libraryItemSchema } from "@/app/(main)/studio/_features/libraryItemSchema";
import { DEFAULT_SPEC } from "@/lib/constants";
import { getDictionary } from "@/lib/i18n/getDictionary";
import type { MannequinSettings } from "@/types/garment3d";

const mannequin: MannequinSettings = { kind: "body", gender: "female", display: "full", pose: "walking" };
const state = { spec: DEFAULT_SPEC, mannequin, colour: "#336699", recent: [] };

describe("the Library (A4)", () => {
  it("offers garments and avatars, each named in both languages, and marks what is in use", () => {
    for (const locale of ["en", "mn"] as const) {
      const t = getDictionary(locale);
      for (const tab of ["garments", "avatars"] as LibraryTab[]) {
        const entries = libraryEntries(tab, state, t);
        expect(entries.length).toBeGreaterThan(0);
        for (const entry of entries) expect(entry.label).toBeTruthy();
      }
    }
    const t = getDictionary("en");
    expect(libraryEntries("garments", state, t).find((entry) => entry.isCurrent)?.id).toBe("garment-tee");
    expect(libraryEntries("avatars", state, t).find((entry) => entry.isCurrent)?.id).toBe("avatar-body-female");
  });

  it("offers a deel, jacket and vest too, every garment card a shipped picture, never a server drape (D-103)", () => {
    const entries = libraryEntries("garments", state, getDictionary("en"));
    for (const { still } of entries) expect(still && existsSync(path.join("public", still))).toBe(true);
    expect(entries.map(({ id }) => id)).toEqual(expect.arrayContaining(["garment-deel", "garment-jacket", "garment-vest"]));
    expect(entries.find(({ id }) => id === "garment-tee")?.still).toBe("/library/garment-tee-female.png");
  });

  it("drapes garment thumbnails the same way whatever the avatar's pose or kind, so they are drawn once", () => {
    const t = getDictionary("en");
    const first = libraryEntries("garments", state, t).map((entry) => entry.thumbnail?.request);
    const later = libraryEntries("garments", { ...state, mannequin: { ...mannequin, pose: "crossed", kind: "form" } }, t).map((entry) => entry.thumbnail?.request);
    expect(later).toEqual(first);
  });

  it("loads only what a Library card can carry when something is dropped", () => {
    for (const entry of libraryEntries("garments", state, getDictionary("en"))) expect(libraryItemSchema.safeParse(entry.item).success).toBe(true);
    expect(libraryItemSchema.safeParse({ type: "garment", garment: "spacesuit" }).success).toBe(false);
    expect(libraryItemSchema.safeParse({ type: "pose", pose: "walking" }).success).toBe(false);
    expect(libraryItemSchema.safeParse("hello").success).toBe(false);
  });
});
