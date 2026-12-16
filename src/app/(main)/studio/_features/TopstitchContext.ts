import { createContext } from "react";
import type { TopstitchStudio } from "./useTopstitchStudio";

/** The studio's topstitches and their tool (G3); null outside the studio (the 3D window of other pages draws none). */
export const TopstitchContext = createContext<TopstitchStudio | null>(null);
