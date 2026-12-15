import { createContext } from "react";

/** The studio's settings (plan A9): length units shown, the cm grid on the pattern sheet, and snapping of dragged points to it. */
export type StudioSettings = { units: "cm" | "in"; grid: boolean; snap: boolean };

/** What the 2D window reads; outside the studio, cm without grid or snapping. */
export const StudioSettingsContext = createContext<StudioSettings>({ units: "cm", grid: false, snap: false });
