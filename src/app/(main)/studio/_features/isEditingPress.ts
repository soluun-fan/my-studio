/** The press's buttons and keys: a pointer or mouse event, or a plain object in tests. */
type Press = { button: number; ctrlKey: boolean };

/**
 * Only the main button edits (as in Figma or Illustrator): a right or middle press, or Ctrl+click (the Mac's right click),
 * never grabs a point, an edge or a piece.
 */
export function isEditingPress({ button, ctrlKey }: Press): boolean {
  return button === 0 && !ctrlKey;
}
