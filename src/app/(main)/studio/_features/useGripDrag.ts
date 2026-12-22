"use client";

import { isButtonLetGo } from "./isButtonLetGo";
import { isEditingPress } from "./isEditingPress";
import { useRef, useState } from "react";

type Mover = (x: number, y: number) => void;

/**
 * Pulling a grip by mouse, pen or finger. `begin` is asked at the press for what each later place of the pointer (px on the page)
 * does; `end` hears whether to keep it: yes on letting go, no when the browser takes the touch away or Escape is pressed. The
 * press stays the grip's own: the camera behind it does not turn.
 */
export function useGripDrag(begin: (x: number, y: number) => Mover, end: (isKept: boolean) => void) {
  const [isHeld, setIsHeld] = useState(false);
  const mover = useRef<Mover | null>(null);
  const finish = (isKept: boolean) => {
    if (!mover.current) return;
    mover.current = null;
    setIsHeld(false);
    end(isKept);
  };
  return {
    isHeld,
    /** For keys pressed while a grip is held: Escape springs it back. True when it did. */
    cancel: () => { const wasHeld = mover.current !== null; finish(false); return wasHeld; },
    handlers: {
      onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
        event.stopPropagation();
        if (!isEditingPress(event) || mover.current) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        mover.current = begin(event.clientX, event.clientY);
        setIsHeld(true);
      },
      onPointerMove: (event: React.PointerEvent<HTMLElement>) => {
        event.stopPropagation();
        if (mover.current && isButtonLetGo(event)) return finish(false);
        mover.current?.(event.clientX, event.clientY);
      },
      onPointerUp: (event: React.PointerEvent<HTMLElement>) => { event.stopPropagation(); finish(true); },
      onPointerCancel: () => finish(false),
      // A click here is not a click on empty floor, which lets go of what is picked.
      onClick: (event: React.MouseEvent<HTMLElement>) => event.stopPropagation(),
    },
  };
}

export type GripDrag = ReturnType<typeof useGripDrag>;
