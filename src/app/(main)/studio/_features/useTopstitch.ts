"use client";

import { useContext } from "react";
import { TopstitchContext } from "./TopstitchContext";

/** The studio's topstitches and their tool (G3), or null where none are kept. */
export function useTopstitch() {
  return useContext(TopstitchContext);
}
