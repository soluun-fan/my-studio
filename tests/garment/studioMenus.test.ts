import { describe, expect, it, vi } from "vitest";
import { createCommandStore } from "@/app/(main)/studio/_features/createCommandStore";
import { STUDIO_MENUS } from "@/app/(main)/studio/_features/studioMenus";
import { studioShortcutKeys } from "@/app/(main)/studio/_features/studioShortcutKeys";
import { menuText as en } from "@/lib/i18n/en/menuText";
import { menuText as mn } from "@/lib/i18n/mn/menuText";

const entries = STUDIO_MENUS.flatMap((menu) => menu.entries);

describe("the studio's menus (A3)", () => {
  it("lists every command once, labelled in both languages", () => {
    const ids = entries.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(en.commands[id]).toBeTruthy();
      expect(mn.commands[id]).toBeTruthy();
    }
    expect(Object.keys(mn.commands).sort()).toEqual(Object.keys(en.commands).sort());
  });

  it("never gives one key to two commands", () => {
    const keyed = entries.filter((entry) => entry.shortcut);
    expect(studioShortcutKeys().size).toBe(keyed.length);
    expect(studioShortcutKeys().get(" ")).toBe("sim.toggle");
    expect(studioShortcutKeys().get("shift+f")).toBe("tool.arrange");
  });
});

describe("the command store", () => {
  it("runs only commands that are registered and available", () => {
    const store = createCommandStore();
    const run = vi.fn();
    expect(store.run("sim.toggle")).toBe(false);
    store.register("sim.toggle", { run, isEnabled: false });
    expect(store.run("sim.toggle")).toBe(false);
    store.register("sim.toggle", { run, isEnabled: true });
    expect(store.run("sim.toggle")).toBe(true);
    expect(run).toHaveBeenCalledOnce();
    store.unregister("sim.toggle");
    expect(store.run("sim.toggle")).toBe(false);
  });

  it("tells the menus only when a state changes, not on every new run function", () => {
    const store = createCommandStore();
    const listener = vi.fn();
    store.subscribe(listener);
    store.register("settings.grid", { run: () => {}, isEnabled: true, isChecked: false });
    const first = store.states();
    store.register("settings.grid", { run: () => {}, isEnabled: true, isChecked: false });
    expect(listener).toHaveBeenCalledOnce();
    expect(store.states()).toBe(first);
    store.register("settings.grid", { run: () => {}, isEnabled: true, isChecked: true });
    expect(listener).toHaveBeenCalledTimes(2);
    expect(store.states()["settings.grid"]).toEqual({ isEnabled: true, isChecked: true });
  });
});

describe("Sewing › Turned seam (D4)", async () => {
  const { seamSourceId } = await import("@/lib/sewing/seamSourceId");
  const { toggledTurned } = await import("@/lib/sewing/toggledTurned");
  it("is on the ' key", () => expect(studioShortcutKeys().get("'")).toBe("sew.turned"));
  it("switches a fold to Turned, keeping the fold, and back", () => {
    const fold = { angle: 1, strength: 10 };
    expect(toggledTurned({ kind: "fold", fold })).toEqual({ kind: undefined, fold });
    expect(toggledTurned({ fold })).toEqual({ kind: "fold", fold });
    expect(toggledTurned({}).kind).toBe("fold");
  });
  it("edits a linked mirror's copy through its source", () => {
    expect(seamSourceId("user-3~mirror")).toBe("user-3");
    expect(seamSourceId("user-3")).toBe("user-3");
  });
});
