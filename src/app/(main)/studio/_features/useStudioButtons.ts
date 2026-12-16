"use client";

import { useContext } from "react";
import { ButtonsContext } from "./ButtonsContext";

/** The studio's buttons and buttonholes and their tool (G1), or null where none are kept. */
export function useStudioButtons() {
  return useContext(ButtonsContext);
}
