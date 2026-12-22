/** Screen pixels the pointer must travel from the press before it drags: under this a press is a click, which only selects. */
const DRAG_START_PX = 3;

/** Whether a press that has travelled `dx`, `dy` screen pixels is a drag yet. */
export function hasDragStarted(dx: number, dy: number): boolean {
  return Math.hypot(dx, dy) >= DRAG_START_PX;
}
