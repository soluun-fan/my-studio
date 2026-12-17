import { describe, expect, it, vi } from "vitest";
import { studioMenuSpecs } from "@/app/(main)/studio/_features/studioMenuSpecs";
import { menuText as en } from "@/lib/i18n/en/menuText";

describe("3D Garment › Display (D11)", () => {
  const run = vi.fn();
  const menus = studioMenuSpecs({ "display.mesh": { isEnabled: true, isChecked: true }, "display.xray": { isEnabled: true, isChecked: false } }, run, en);
  const garment = menus.find((menu) => menu.label === en.menus.garment3d);
  const display = garment?.items.find((item) => item.label === en.submenus.display);

  it("gathers the display toggles into one submenu of the 3D Garment menu", () => {
    expect(display?.submenu?.map((item) => item.label)).toEqual(
      ["display.outlines", "display.seams", "display.stitches", "display.internalLines", "display.mesh", "display.avatar", "display.xray"].map((id) => en.commands[id as keyof typeof en.commands]),
    );
    expect(garment?.items.filter((item) => item.submenu).map((item) => item.label)).toEqual([en.submenus.quality, en.submenus.display]);
  });

  it("shows each toggle checked as its command says, greyed until a window offers it, and runs it", () => {
    const mesh = display?.submenu?.find((item) => item.label === en.commands["display.mesh"]);
    expect(mesh).toMatchObject({ checked: true, disabled: false });
    expect(display?.submenu?.find((item) => item.label === en.commands["display.stitches"])?.disabled).toBe(true);
    mesh?.onSelect?.();
    expect(run).toHaveBeenCalledWith("display.mesh");
  });
});
