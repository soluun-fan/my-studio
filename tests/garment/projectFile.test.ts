import { describe, expect, it } from "vitest";
import type { StudioSnapshot } from "@/app/(main)/studio/_features/editPartOf";
import { newProjectSnapshot } from "@/app/(main)/studio/_features/newProjectSnapshot";
import { projectFileOf } from "@/app/(main)/studio/_features/projectFileOf";
import { projectNameOf } from "@/app/(main)/studio/_features/projectNameOf";
import { readProjectFile } from "@/app/(main)/studio/_features/readProjectFile";
import { snapshotOfProject } from "@/app/(main)/studio/_features/snapshotOfProject";
import { DEFAULT_SPEC } from "@/lib/constants";

const made: StudioSnapshot = {
  spec: { ...DEFAULT_SPEC, measurements: { ...DEFAULT_SPEC.measurements, chest: 110 }, pointMoves: { front: { hem: { x: 12, y: -4 } } } },
  picked: { fabricHex: "#aa3344", print: "stripes", printHex: "#ffffff", colourways: [{ fabricHex: "#aa3344", print: "stripes", printHex: "#ffffff" }], colourway: 0 },
  material: "denim", tuning: { gsm: 340, bendingLengthCm: 4 }, pieceFabrics: { sleeve: "poplin" }, colours: { poplin: "#123456" },
  pieceContacts: { sleeve: { layer: 1, thicknessMm: 2.5 }, "free-2": { layer: 3 } },
  looks: { denim: { relief: 2, scale: 1.5 } },
  mannequin: { kind: "body", gender: "male", display: "full", pose: "relaxed", armPose: { left: { raise: 30, swing: 5, elbow: 10 }, right: { raise: 30, swing: 0, elbow: 0 } } },
};

describe("project file (File ▸ Save / Open)", () => {
  it("opens exactly what was saved", () => {
    const text = JSON.stringify(projectFileOf(made, "Summer shirt", new Date("2026-12-15T10:00:00Z")));
    const read = readProjectFile(text);
    expect(read.ok).toBe(true);
    if (!read.ok) return;
    expect(read.project.name).toBe("Summer shirt");
    expect(snapshotOfProject(read.project)).toEqual(made);
  });

  it("refuses a broken or foreign file without throwing", () => {
    expect(readProjectFile("{ not json")).toEqual({ ok: false, error: "unreadable" });
    expect(readProjectFile(JSON.stringify({ hello: 1 }))).toEqual({ ok: false, error: "unreadable" });
    const file = projectFileOf(made, "x", new Date());
    expect(readProjectFile(JSON.stringify({ ...file, design: { ...file.design, spec: { ...file.design.spec, measurements: { chest: -5 } } } })).ok).toBe(false);
  });

  it("says when a file comes from a newer studio", () => {
    expect(readProjectFile(JSON.stringify({ ...projectFileOf(made, "x", new Date()), version: 99 }))).toEqual({ ok: false, error: "newer" });
  });

  it("starts a new project from the first draft and keeps the avatar", () => {
    const fresh = newProjectSnapshot(made.mannequin);
    expect(fresh.spec).toEqual(DEFAULT_SPEC);
    expect(fresh.material).toBe("jersey");
    expect(fresh.mannequin).toEqual(made.mannequin);
    const read = readProjectFile(JSON.stringify(projectFileOf(fresh, "New", new Date())));
    expect(read.ok && snapshotOfProject(read.project)).toEqual(fresh);
  });

  it("keeps pieces moved on the 2D sheet, and still opens version 1 files without them", () => {
    const layout = { kind: "tee" as const, pieces: { sleeve: { x: 12, y: -3, rotation: 90, flip: true } } };
    const read = readProjectFile(JSON.stringify(projectFileOf({ ...made, layout }, "x", new Date())));
    expect(read.ok && snapshotOfProject(read.project).layout).toEqual(layout);
    const { layout: _dropped, ...older } = { ...projectFileOf(made, "x", new Date()), version: 1 };
    void _dropped;
    expect(readProjectFile(JSON.stringify(older)).ok).toBe(true);
  });

  it("keeps each piece's layer and collision thickness, drops them when out of range, and opens files without them", () => {
    const file = projectFileOf(made, "x", new Date());
    const read = readProjectFile(JSON.stringify(file));
    expect(read.ok && snapshotOfProject(read.project).pieceContacts).toEqual(made.pieceContacts);
    for (const wrong of [{ sleeve: { layer: 10 } }, { sleeve: { layer: 1.5 } }, { "free-2": { thicknessMm: 6 } }, { sleeve: { thicknessMm: -1 } }, { elbow: { layer: 1 } }]) {
      const opened = readProjectFile(JSON.stringify({ ...file, fabrics: { ...file.fabrics, pieceContacts: wrong } }));
      expect(opened.ok).toBe(true);
      expect(opened.ok && snapshotOfProject(opened.project).pieceContacts).toBeUndefined();
      expect(opened.ok && snapshotOfProject(opened.project).pieceFabrics).toEqual(made.pieceFabrics);
    }
    const { pieceContacts: _none, ...older } = file.fabrics;
    void _none;
    const opened = readProjectFile(JSON.stringify({ ...file, fabrics: older }));
    expect(opened.ok && snapshotOfProject(opened.project)).toEqual({ ...made, pieceContacts: undefined });
  });

  it("names a project after its file", () => {
    expect(projectNameOf("Summer shirt.uran.json")).toBe("Summer shirt");
    expect(projectNameOf("old.json")).toBe("old");
  });
});
