import { describe, expect, it } from "vitest";
import { studioShortcutKeys } from "@/app/(main)/studio/_features/studioShortcutKeys";

describe("Studio without text menus (owner, 2026-12-18)", () => {
  it("keeps the catalogue's single-key shortcuts though no menu shows them", () => {
    const keys = studioShortcutKeys();
    expect(keys.get(" ")).toBe("sim.toggle");
    expect(keys.get("q")).toBe("tool.move");
    expect(keys.get("w")).toBe("tool.pin");
    expect(keys.get("z")).toBe("tool.edit");
    expect(keys.get("n")).toBe("sew.segment");
    expect(keys.get("?")).toBe("help.shortcuts");
  });
});
