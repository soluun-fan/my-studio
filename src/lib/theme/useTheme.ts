"use client";

import { useState } from "react";

/** Workspace theme. Bright light is the default; the `light` class goes on the `.uran` root, not <html>. */
export function useTheme() {
  const [isDark, setIsDark] = useState(false);
  return { isDark, toggleTheme: () => setIsDark((dark) => !dark) };
}
