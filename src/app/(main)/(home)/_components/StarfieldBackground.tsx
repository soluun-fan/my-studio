"use client";

import { useEffect, useRef } from "react";

export default function StarfieldBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let stop: (() => void) | undefined;
    let isCancelled = false;
    import("../_features/startStarfield")
      .then(({ startStarfield }) => {
        if (isCancelled || !canvasRef.current) return;
        stop = startStarfield(canvasRef.current);
      })
      .catch(() => undefined);
    return () => {
      isCancelled = true;
      stop?.();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className="fixed inset-0 -z-10 block h-screen w-screen" />;
}
