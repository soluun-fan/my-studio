"use client";

import { useEffect, useState } from "react";

/** Whether a passing message is still shown: it hides itself this long after it changes, or when dismissed; a new message shows again. */
export function useAutoHide(message: string, afterMs = 4000): { isShown: boolean; hide: () => void } {
  const [hidden, setHidden] = useState<string | null>(null);
  useEffect(() => {
    const timer = window.setTimeout(() => setHidden(message), afterMs);
    return () => window.clearTimeout(timer);
  }, [message, afterMs]);
  return { isShown: hidden !== message, hide: () => setHidden(message) };
}
