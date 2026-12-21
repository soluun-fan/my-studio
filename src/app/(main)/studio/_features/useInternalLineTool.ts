"use client";

import { useContext } from "react";
import { InternalLinesContext } from "./InternalLinesContext";

/** The design's internal lines and their tool (B4), or null where none are kept. */
export function useInternalLineTool() {
  return useContext(InternalLinesContext);
}
