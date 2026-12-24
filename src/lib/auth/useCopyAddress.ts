"use client";

import { useRef, useState } from "react";

/**
 * Copies this page's address. An app's built-in browser may refuse the clipboard: then the address field (`fieldRef`) is
 * selected so it can be copied by hand.
 */
export function useCopyAddress() {
  const [isCopied, setIsCopied] = useState(false);
  const fieldRef = useRef<HTMLInputElement>(null);

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setIsCopied(true);
    } catch {
      fieldRef.current?.select();
    }
  };

  return { isCopied, fieldRef, copyAddress };
}
