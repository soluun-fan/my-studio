"use client";

import { useState } from "react";

/**
 * One pattern is sized once. The measurement dialog opens when a pattern starts (nothing saved, an old save without
 * the mark, a preset link, or a ready model picked in the studio) and stays closed while the same pattern is
 * continued. Finishing or closing the dialog marks the pattern as sized; the button in the measure tab reopens it.
 */
export function usePatternSizing() {
  const [isSized, setIsSized] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const markSized = () => {
    setIsSized(true);
    setIsDialogOpen(false);
  };

  return {
    isSized,
    isDialogOpen,
    /** After load: the restored pattern's mark decides whether to ask. */
    restore: (wasSized: boolean) => {
      setIsSized(wasSized);
      setIsDialogOpen(!wasSized);
    },
    startNew: () => {
      setIsSized(false);
      setIsDialogOpen(true);
    },
    open: () => setIsDialogOpen(true),
    finish: markSized,
    skip: markSized,
  };
}
