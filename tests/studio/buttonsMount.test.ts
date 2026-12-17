import { describe, expect, it } from "vitest";
import { buttonTrimsOf } from "@/app/(main)/studio/_features/buttonTrimsOf";
import type { StudioSnapshot } from "@/app/(main)/studio/_features/editPartOf";
import { editPartOf } from "@/app/(main)/studio/_features/editPartOf";
import { projectFileOf } from "@/app/(main)/studio/_features/projectFileOf";
import { readProjectFile } from "@/app/(main)/studio/_features/readProjectFile";
import { snapshotOfProject } from "@/app/(main)/studio/_features/snapshotOfProject";
import { DEFAULT_SPEC } from "@/lib/constants";
import type { SavedButtons } from "@/types/buttons";

const style = { sizeMm: 15, holes: 4, colour: "#222222" } as const;
const saved: SavedButtons = {
  kind: "tee",
  buttons: [{ ...style, id: "button-1", piece: "front", at: { x: 20, y: 10 }, holeId: "buttonhole-2" }, { ...style, id: "button-2", piece: "front", at: { x: 20, y: 20 } }],
  holes: [{ id: "buttonhole-1", piece: "front", at: { x: 5, y: 20 }, lengthMm: 17, angle: 0 }, { id: "buttonhole-2", piece: "front", at: { x: 5, y: 10 }, lengthMm: 17, angle: 0 }],
};
const plain: StudioSnapshot = {
  spec: DEFAULT_SPEC, picked: { fabricHex: "#aa3344", print: "plain", printHex: "#ffffff", colourways: [{ fabricHex: "#aa3344", print: "plain", printHex: "#ffffff" }], colourway: 0 },
  material: "jersey", colours: {}, looks: {}, mannequin: { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" },
};

describe("G1 buttons mounted", () => {
  it("the drape gets only buttoned buttons and their holes; nothing buttoned asks for nothing", () => {
    expect(buttonTrimsOf(saved)).toEqual({ buttons: { kind: "tee", buttons: [saved.buttons[0]], holes: [saved.holes[1]] } });
    expect(buttonTrimsOf({ ...saved, buttons: [saved.buttons[1]] })).toBeUndefined();
    expect(buttonTrimsOf({ ...saved, holes: [saved.holes[0]] })).toBeUndefined();
    expect(buttonTrimsOf(null)).toBeUndefined();
  });

  it("buttons are one undo step of their own and are saved in the project file", () => {
    expect(editPartOf(plain, { ...plain, buttons: saved })).toBe("buttons");
    const read = readProjectFile(JSON.stringify(projectFileOf({ ...plain, buttons: saved }, "Shirt", new Date("2026-12-17T10:00:00Z"))));
    expect(read.ok).toBe(true);
    if (read.ok) expect(snapshotOfProject(read.project).buttons).toEqual(saved);
  });
});
