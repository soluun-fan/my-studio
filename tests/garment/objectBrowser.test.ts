import { describe, expect, it } from "vitest";
import { editPartOf, type StudioSnapshot } from "@/app/(main)/studio/_features/editPartOf";
import { projectFileOf } from "@/app/(main)/studio/_features/projectFileOf";
import { readProjectFile } from "@/app/(main)/studio/_features/readProjectFile";
import { snapshotOfProject } from "@/app/(main)/studio/_features/snapshotOfProject";
import { withoutFlagged } from "@/app/(main)/studio/_features/withoutFlagged";
import { DEFAULT_SPEC } from "@/lib/constants";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { pieceFlagsSchema } from "@/lib/pattern/pieceFlagsSchema";

const base: StudioSnapshot = {
  spec: DEFAULT_SPEC, picked: { fabricHex: null, print: "plain", printHex: null, colourways: [], colourway: 0 }, material: "jersey", colours: {}, looks: {},
  mannequin: { kind: "form", gender: "female", display: "torso", pose: "relaxed" },
};

describe("Object Browser: hide and lock pieces (A5)", () => {
  const pattern = draftPattern(DEFAULT_SPEC);

  it("hidden pieces leave the view, locked ones only the edit handles; nothing flagged keeps the same pattern", () => {
    expect(withoutFlagged(pattern, {}, "hidden")).toBe(pattern);
    const flags = { sleeve: { hidden: true }, front: { locked: true } };
    expect(withoutFlagged(pattern, flags, "hidden").pieces.map(({ id }) => id)).not.toContain("sleeve");
    expect(withoutFlagged(pattern, flags, "hidden").pieces.map(({ id }) => id)).toContain("front");
    expect(withoutFlagged(pattern, flags, "locked").pieces.map(({ id }) => id)).not.toContain("front");
  });

  it("checks saved flags: drawn pieces too, nothing else", () => {
    expect(pieceFlagsSchema.safeParse({ "free-3": { hidden: true }, back: { locked: true } }).success).toBe(true);
    expect(pieceFlagsSchema.safeParse({ elbow: { hidden: true } }).success).toBe(false);
    expect(pieceFlagsSchema.safeParse({ back: { hidden: "yes" } }).success).toBe(false);
  });

  it("is one undo step and kept in the project file", () => {
    const flagged = { ...base, pieceFlags: { back: { hidden: true } } };
    expect(editPartOf(base, flagged)).toBe("pieceFlags");
    const read = readProjectFile(JSON.stringify(projectFileOf(flagged, "Flags", new Date())));
    expect(read.ok && snapshotOfProject(read.project).pieceFlags).toEqual({ back: { hidden: true } });
  });
});
