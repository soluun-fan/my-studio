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
    store.register("tool.pin", { run: () => {}, isEnabled: true, isChecked: false });
    const first = store.states();
    store.register("tool.pin", { run: () => {}, isEnabled: true, isChecked: false });
    expect(listener).toHaveBeenCalledOnce();
    expect(store.states()).toBe(first);
    store.register("tool.pin", { run: () => {}, isEnabled: true, isChecked: true });
    expect(listener).toHaveBeenCalledTimes(2);
    expect(store.states()["tool.pin"]).toEqual({ isEnabled: true, isChecked: true });
  });
});
