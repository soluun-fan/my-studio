"use client";

import { useEffect, useEffectEvent } from "react";

/** Calls `onImage` with an image pasted anywhere on the page (Ctrl/Cmd + V), while `isEnabled`. */
export function usePasteImage(onImage: (file: File) => void, isEnabled: boolean) {
  const handleImage = useEffectEvent(onImage);

  useEffect(() => {
    if (!isEnabled) return;
    const onPaste = (event: ClipboardEvent) => {
      const image = Array.from(event.clipboardData?.files ?? []).find((file) => file.type.startsWith("image/"));
      if (!image) return;
      event.preventDefault();
      handleImage(image);
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [isEnabled]);
}
