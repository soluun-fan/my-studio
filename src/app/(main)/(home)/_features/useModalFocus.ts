"use client";

import { useEffect, useState } from "react";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * While a full-screen panel is open: focus goes into it and Tab stays inside it, Escape closes it, the page behind does not
 * scroll, and on closing, focus returns to what opened it (without scrolling there). Give the returned callback as the panel's ref;
 * `onClose` must keep its identity (useCallback).
 */
export function useModalFocus(isOpen: boolean, onClose: () => void): (panel: HTMLElement | null) => void {
  const [panel, setPanel] = useState<HTMLElement | null>(null);
  useEffect(() => {
    if (!isOpen || !panel) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const items = () => [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)];
    items()[0]?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") return onClose();
      if (event.key !== "Tab") return;
      const list = items();
      const first = list[0], last = list[list.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    const root = document.documentElement, overflow = root.style.overflow;
    root.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      root.style.overflow = overflow;
      opener?.focus({ preventScroll: true });
    };
  }, [isOpen, panel, onClose]);
  return setPanel;
}
