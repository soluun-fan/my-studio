"use client";

import { useSyncExternalStore } from "react";

let supported: boolean | undefined;

const detect = () => {
  if (supported !== undefined) return supported;
  try {
    const canvas = document.createElement("canvas");
    supported = Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    supported = false;
  }
  return supported;
};

const subscribe = () => () => {};

/** Whether this browser can draw WebGL; assumed yes on the server, checked once in the browser. */
export function useWebGLSupport(): boolean {
  return useSyncExternalStore(subscribe, detect, () => true);
}
