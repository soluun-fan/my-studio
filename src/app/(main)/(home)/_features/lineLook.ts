import type { ClothState, StoryLineKind } from "@/types/clothStory";

export type LineLook = { opacity: number; draw: number; color: string; lift: number };

/**
 * How each kind of line looks at this moment of the story: chalk draws in with the drafting, the cut glows round
 * the outline and is gone once the offcut falls, seams and trim come with the finishing.
 */
export function lineLook(kind: StoryLineKind, state: ClothState): LineLook {
  switch (kind) {
    case "fold":
      return { opacity: 0.75 * state.folds, draw: 1, color: "#c8a35c", lift: 1.5 };
    case "chalk":
      return { opacity: 0.95 * state.chalk, draw: state.draw, color: "#f3ead6", lift: 1.2 };
    case "cut":
      return { opacity: state.cut > 0 ? 1 - state.fall : 0, draw: state.cut, color: "#ffd88a", lift: 1.6 };
    case "seam":
      return { opacity: state.trim, draw: state.trim, color: "#d9b26a", lift: 1.4 };
    case "trim":
      return { opacity: state.trim, draw: state.trim, color: "#e8c178", lift: 2.5 };
  }
}
