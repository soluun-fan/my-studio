import { describe, expect, it } from "vitest";
import { pieceActionsOf } from "@/app/(main)/studio/_features/pieceActionsOf";

const on = { isEnabled: true }, off = { isEnabled: false };

describe("the selection bar offers only what the studio can do to the picked piece", () => {
  it("a drafted piece in 2D: move, points, flip, turn, copy and hide, with shortcuts; no delete", () => {
    const actions = pieceActionsOf({ "tool.transform": on, "tool.edit": { isEnabled: true, isChecked: true }, "piece.duplicate": on, "piece.hide": on, "piece.delete": off, "pattern.cutSew": off }, "2d", true);
    expect(actions.map(({ key }) => key)).toEqual(["move", "editPoints", "flip", "turn", "duplicate", "hide"]);
    expect(actions.find(({ key }) => key === "move")?.shortcut).toBe("A");
    expect(actions.find(({ key }) => key === "editPoints")?.isOn).toBe(true);
    expect(actions.find(({ key }) => key === "duplicate")?.shortcut).toBe("Ctrl+D");
  });

  it("a drawn piece can be deleted, so it is not also offered Hide (one control per job)", () => {
    const keys = pieceActionsOf({ "piece.delete": on, "piece.hide": on, "pattern.symmetric": on }, "2d", true).map(({ key }) => key);
    expect(keys).toContain("delete");
    expect(keys).toContain("mirror");
    expect(keys).not.toContain("hide");
  });

  it("a locked piece is not flipped or turned; the 3D bar has no 2D tools", () => {
    expect(pieceActionsOf({}, "2d", false)).toEqual([]);
    const keys = pieceActionsOf({ "tool.transform": on, "piece.resetPlace": on, "piece.hide": on, "piece.duplicate": on }, "3d", true).map(({ key }) => key);
    expect(keys).toEqual(["duplicate", "resetPlace", "hide"]);
  });
});
