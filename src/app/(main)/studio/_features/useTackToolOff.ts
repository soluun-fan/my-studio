"use client";

import { useEffect } from "react";
import { tackTool } from "./tackTool";

/**
 * Keeps the Tack tool (D8) off while the caller is shown: a click on the cloth then belongs to the button tool (G1), not to a tack.
 * Turned on again meanwhile (toolbar, menu), it is turned straight back off.
 */
export function useTackToolOff() {
  useEffect(() => {
    const keepOff = () => { if (tackTool.snapshot().isOn) tackTool.setOn(false); };
    keepOff();
    return tackTool.subscribe(keepOff);
  }, []);
}
