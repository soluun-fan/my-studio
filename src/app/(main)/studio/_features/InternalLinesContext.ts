import { createContext } from "react";
import type { InternalLineStudio } from "./useInternalLineStudio";

/** The design's internal lines and their tool (B4); null outside the studio. */
export const InternalLinesContext = createContext<InternalLineStudio | null>(null);
