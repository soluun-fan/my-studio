import { describe, expect, it } from "vitest";
import { editHistoryStep, type EditHistory } from "@/app/(main)/studio/_features/editHistoryStep";
import { editPartOf, type StudioSnapshot } from "@/app/(main)/studio/_features/editPartOf";
import { DEFAULT_SPEC } from "@/lib/constants";

const start: EditHistory<number> = { present: 0, past: [], future: [], gesture: null };
const change = (history: EditHistory<number>, snapshot: number, gesture: number) =>
  editHistoryStep(history, { kind: "change", snapshot, part: "size", gesture });

describe("edit history (undo / redo)", () => {
  it("keeps what the page restores before any input as the start, not a step", () => {
    const loaded = change(start, 5, 0);
    expect(loaded).toMatchObject({ present: 5, past: [] });
    expect(editHistoryStep(loaded, { kind: "undo" })).toBe(loaded);
  });

  it("makes one step of everything a single drag or key burst changes", () => {
    let history = change(start, 1, 1);
    history = change(history, 2, 1);
    history = change(history, 3, 1);
    expect(history.past.map((entry) => entry.snapshot)).toEqual([0]);
    expect(editHistoryStep(history, { kind: "undo" }).present).toBe(0);
  });

  it("undoes and redoes step by step, and a new edit drops what was undone", () => {
    let history = change(change(start, 1, 1), 2, 2);
    history = editHistoryStep(history, { kind: "undo" });
    expect(history.present).toBe(1);
    expect(history.future.map((entry) => entry.snapshot)).toEqual([2]);
    history = editHistoryStep(history, { kind: "redo" });
    expect(history.present).toBe(2);
    history = editHistoryStep(editHistoryStep(history, { kind: "undo" }), { kind: "undo" });
    expect(history.present).toBe(0);
    history = change(history, 7, 3);
    expect(history).toMatchObject({ present: 7, future: [] });
    expect(editHistoryStep(history, { kind: "redo" })).toBe(history);
  });

  it("does not merge an edit after undo into the step before it", () => {
    let history = change(start, 1, 1);
    history = editHistoryStep(history, { kind: "undo" });
    history = change(history, 4, 1);
    expect(history.past.map((entry) => entry.snapshot)).toEqual([0]);
  });

  it("keeps at most 100 steps", () => {
    let history = start;
    for (let k = 1; k <= 130; k += 1) history = change(history, k, k);
    expect(history.past).toHaveLength(100);
    expect(history.past[0].snapshot).toBe(30);
  });
});

describe("what an edit was", () => {
  const before: StudioSnapshot = {
    spec: DEFAULT_SPEC, picked: { fabricHex: null, print: "plain", printHex: null, colourways: [], colourway: 0 },
    material: "jersey", colours: {}, looks: {}, mannequin: { kind: "body", gender: "female", display: "full", pose: "relaxed" },
  };
  it("names the part that changed", () => {
    expect(editPartOf(before, { ...before, spec: { ...DEFAULT_SPEC, pointMoves: { front: { a: { x: 1, y: 0 } } } } })).toBe("points");
    expect(editPartOf(before, { ...before, spec: { ...DEFAULT_SPEC, measurements: { ...DEFAULT_SPEC.measurements, chest: 120 } } })).toBe("size");
    expect(editPartOf(before, { ...before, material: "denim" })).toBe("fabric");
    expect(editPartOf(before, { ...before, tuning: { gsm: 300 } })).toBe("physics");
    expect(editPartOf(before, { ...before, pieceContacts: { "free-1": { layer: 1 } } })).toBe("layer");
    expect(editPartOf(before, { ...before, looks: { jersey: { relief: 2 } } })).toBe("look");
    expect(editPartOf(before, { ...before, mannequin: { ...before.mannequin, armPose: { left: { raise: 40, swing: 0, elbow: 0 }, right: { raise: 40, swing: 0, elbow: 0 } } } })).toBe("pose");
    expect(editPartOf(before, { ...before, mannequin: { ...before.mannequin, gender: "male" } })).toBe("avatar");
    expect(editPartOf(before, { ...before, picked: { ...before.picked, fabricHex: "#112233" } })).toBe("colour");
  });
});
