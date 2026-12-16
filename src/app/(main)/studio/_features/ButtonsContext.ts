import { createContext } from "react";
import type { ButtonStudio } from "./useButtonStudio";

/** The studio's buttons and their tool (G1); null outside the studio (the 3D window of other pages draws none). */
export const ButtonsContext = createContext<ButtonStudio | null>(null);
