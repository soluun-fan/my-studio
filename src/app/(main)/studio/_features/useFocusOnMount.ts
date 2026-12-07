"use client";

import { useCallback } from "react";

/**
 * Callback ref that moves keyboard focus to an element once, when it appears (e.g. a dialog panel, so Tab and
 * screen readers start inside it). Stable across renders, so later renders never pull focus back.
 */
export function useFocusOnMount<T extends HTMLElement>() {
  return useCallback((node: T | null) => node?.focus(), []);
}
