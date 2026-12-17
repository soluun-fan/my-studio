import type { ReactNode } from "react";
import { ButtonsContext } from "../_features/ButtonsContext";
import { type StudioSettings, StudioSettingsContext } from "../_features/StudioSettingsContext";
import { TopstitchContext } from "../_features/TopstitchContext";
import type { TrimsStudio } from "../_features/useTrimsStudio";

type StudioContextsProps = { settings: StudioSettings; trims: TrimsStudio; children: ReactNode };

/** The studio's shared state handed to the windows below it: the settings, the topstitches (G3) and the buttons (G1). */
export default function StudioContexts({ settings, trims, children }: StudioContextsProps) {
  return (
    <StudioSettingsContext value={settings}>
      <TopstitchContext value={trims.topstitch}>
        <ButtonsContext value={trims.buttons}>{children}</ButtonsContext>
      </TopstitchContext>
    </StudioSettingsContext>
  );
}
