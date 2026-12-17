"use client";

import { useEffect, useState } from "react";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

/** A muted, looping film: plays by itself unless the visitor asked for less motion, and by hand. Give `ref` to the `<video>`. */
export function useFilm() {
  const isStill = usePrefersReducedMotion();
  const [video, setVideo] = useState<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // A browser may refuse to start it (data saver, low power): the poster stays and the button starts it.
  useEffect(() => {
    if (video && !isStill) video.play().catch(() => undefined);
  }, [video, isStill]);

  const toggle = () => {
    if (!video) return;
    if (video.paused) video.play().catch(() => undefined);
    else video.pause();
  };
  return { ref: setVideo, isPlaying, toggle, events: { onPlay: () => setIsPlaying(true), onPause: () => setIsPlaying(false) } };
}
