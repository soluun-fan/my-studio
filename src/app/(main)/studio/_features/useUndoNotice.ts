"use client";

import { useEffect, useState } from "react";

/** How long (ms) a "deleted · Undo" notice stays. */
const SHOWN_MS = 6000;

/** A short notice after an action that removed something (a piece deleted or hidden), with Undo beside it; it goes by itself. */
export function useUndoNotice() {
  const [notice, setNotice] = useState<{ text: string; at: number } | null>(null);
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), SHOWN_MS);
    return () => window.clearTimeout(timer);
  }, [notice]);
  return { text: notice?.text ?? null, show: (text: string) => setNotice({ text, at: Date.now() }), dismiss: () => setNotice(null) };
}

export type UndoNotice = ReturnType<typeof useUndoNotice>;
