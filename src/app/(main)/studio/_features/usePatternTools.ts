"use client";
import { useEffect, useState } from "react";
export type PatternTool = "select" | "edit" | "add" | "internal" | "sew";
/** Tool shortcuts never intercept typing in a form. */
export function usePatternTools() {
  const [tool, setTool] = useState<PatternTool>("select");
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLElement && (event.target.closest("input,textarea,select") || event.target.isContentEditable)) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const next = ({ Escape: "select", v: "select", i: "internal", s: "sew" } as const)[event.key as "Escape"];
      if (next) { event.preventDefault(); setTool(next); }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  return { tool, setTool };
}
