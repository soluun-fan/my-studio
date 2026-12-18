import { describe, expect, it, vi } from "vitest";
import { studioMenuSpecs } from "@/app/(main)/studio/_features/studioMenuSpecs";
import { studioShortcutKeys } from "@/app/(main)/studio/_features/studioShortcutKeys";
import { menuText as en } from "@/lib/i18n/en/menuText";

describe("Studio menu bar (owner, 2026-12-18)", () => {
  const menus = studioMenuSpecs({}, vi.fn(), en);
  const labels = menus.map((menu) => menu.label);

  it("has no 3D Garment or Materials menu: the 3D toolbar and the Property Editor hold their commands", () => {
    expect(labels).not.toContain(en.menus.garment3d);
    expect(labels).toEqual(["view", "pattern2d", "avatar", "sewing", "settings", "help"].map((key) => en.menus[key as keyof typeof en.menus]));
  });

  it("keeps the 3D window's single-key shortcuts", () => {
    const keys = studioShortcutKeys();
    expect(keys.get(" ")).toBe("sim.toggle");
    expect(keys.get("q")).toBe("tool.move");
    expect(keys.get("w")).toBe("tool.pin");
  });
});
