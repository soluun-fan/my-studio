import { describe, expect, it } from "vitest";
import { hasDragStarted } from "@/app/(main)/studio/_features/hasDragStarted";
import { isButtonLetGo } from "@/app/(main)/studio/_features/isButtonLetGo";
import { isEditingPress } from "@/app/(main)/studio/_features/isEditingPress";

describe("a click never edits the pattern", () => {
  it("only the main button, without Ctrl, may grab a point, edge or piece", () => {
    expect(isEditingPress({ button: 0, ctrlKey: false })).toBe(true);
    expect(isEditingPress({ button: 2, ctrlKey: false })).toBe(false);
    expect(isEditingPress({ button: 1, ctrlKey: false })).toBe(false);
    expect(isEditingPress({ button: 0, ctrlKey: true })).toBe(false);
  });

  it("a press is a click until the pointer travels 3 screen pixels", () => {
    expect(hasDragStarted(0, 0)).toBe(false);
    expect(hasDragStarted(1, 1)).toBe(false);
    expect(hasDragStarted(2, 2)).toBe(false);
    expect(hasDragStarted(3, 0)).toBe(true);
    expect(hasDragStarted(-2, -3)).toBe(true);
  });

  it("a drag whose let-go was lost ends instead of following a hovering mouse", () => {
    expect(isButtonLetGo({ buttons: 0, pointerType: "mouse" })).toBe(true);
    expect(isButtonLetGo({ buttons: 2, pointerType: "mouse" })).toBe(true);
    expect(isButtonLetGo({ buttons: 1, pointerType: "mouse" })).toBe(false);
    expect(isButtonLetGo({ buttons: 0, pointerType: "touch" })).toBe(false);
  });
});
