"use client";

import { useThree } from "@react-three/fiber";
import { useSyncExternalStore } from "react";

/** A theme colour (`--accent`, `--ink` …) for things drawn in the 3D window, kept with the light or dark theme. */
export function useStageColour(token: `--${string}`): string {
  const canvas = useThree((state) => state.gl.domElement);
  return useSyncExternalStore(
    (changed) => {
      const themed = canvas.closest(".uran");
      const watcher = new MutationObserver(changed);
      if (themed) watcher.observe(themed, { attributes: true, attributeFilter: ["class"] });
      return () => watcher.disconnect();
    },
    () => getComputedStyle(canvas).getPropertyValue(token).trim() || "white",
  );
}
