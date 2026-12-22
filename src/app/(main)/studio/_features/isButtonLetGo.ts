/**
 * The main button is no longer held during a move: the browser lost the let-go (a context menu, a window switch), so the
 * drag must end here rather than follow a pointer that is only hovering.
 */
export function isButtonLetGo({ buttons, pointerType }: { buttons: number; pointerType: string }): boolean {
  return pointerType === "mouse" && (buttons & 1) === 0;
}
