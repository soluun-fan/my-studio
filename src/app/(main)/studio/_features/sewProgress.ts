import type { SewAction, SewState } from "@/types/sewAlong";
import { smoothStep } from "./smoothStep";

/** How much of a step's length (0–1) the cloth takes to close behind the needle. */
const TRAIL = 0.18;

/**
 * How far an action has got at one point of the cloth (0 not begun, 1 done): done once its step is past, not begun before it, and
 * during it closed where the needle has passed (`along`: where the point lies on the step's seams). `order`: the actions in step order.
 */
export function sewProgress(order: SewAction[], state: SewState, action: SewAction, along: number): number {
  const step = order.indexOf(action);
  if (step < 0 || step < state.step) return 1;
  if (step > state.step) return 0;
  return smoothStep((state.needle * (1 + TRAIL) - along) / TRAIL);
}
