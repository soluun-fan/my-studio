import { describe, expect, it } from "vitest";
import { PLANNED_COMMANDS } from "@/app/(main)/studio/_features/plannedCommands";
import { shownStudioMenus } from "@/app/(main)/studio/_features/shownStudioMenus";
import { STUDIO_MENUS } from "@/app/(main)/studio/_features/studioMenus";

const shown = shownStudioMenus();

describe("the menus as shown", () => {
  it("leave out every command still to be built, but keep it in the catalogue", () => {
    const shownIds = shown.flatMap((menu) => menu.entries.map((entry) => entry.id));
    const catalogue = new Set(STUDIO_MENUS.flatMap((menu) => menu.entries.map((entry) => entry.id)));
    for (const id of PLANNED_COMMANDS) {
      expect(shownIds).not.toContain(id);
      expect(catalogue.has(id)).toBe(true);
    }
  });

  it("drop a menu left empty and never open a menu on a rule", () => {
    expect(shown.every((menu) => menu.entries.length > 0)).toBe(true);
    for (const menu of shown) expect(menu.entries[0]?.separatorBefore).toBe(false);
  });

  it("put the camera views in View, first after Edit", () => {
    expect(shown[0]?.key).toBe("view");
    expect(shown[0]?.entries.map((entry) => entry.id)).toEqual(["view.front", "view.side", "view.back"]);
    const garment = shown.find((menu) => menu.key === "garment3d")?.entries.map((entry) => entry.id) ?? [];
    expect(garment.some((id) => id.startsWith("view."))).toBe(false);
  });
});
