import type { FabricDye } from "./fabric";

/** A design's colourways as the studio shows them: each one's colours, which is shown, and how to change the list. */
export type Colourways = {
  dyes: FabricDye[];
  shown: number;
  canAdd: boolean;
  show: (index: number) => void;
  add: () => void;
  remove: () => void;
};
