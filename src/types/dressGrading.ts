import type { AssembleResult } from "./dressPattern";

/** One size of a graded dress (plan B10): the chart size's name and the dress drafted at it. */
export type GradedSize = { size: string; result: AssembleResult };
