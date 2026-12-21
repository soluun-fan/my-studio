"use client";

import { useContext } from "react";
import { ShapeContext } from "./ShapeContext";

/** Shaping by hand (`useShapeStudio`), or null outside the studio. */
export function useShape() {
  return useContext(ShapeContext);
}
