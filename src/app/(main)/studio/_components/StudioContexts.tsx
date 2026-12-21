import type { ReactNode } from "react";
import { ButtonsContext } from "../_features/ButtonsContext";
import { type StudioSettings, StudioSettingsContext } from "../_features/StudioSettingsContext";
import { ShapeContext } from "../_features/ShapeContext";
import { TopstitchContext } from "../_features/TopstitchContext";
import type { ShapeStudio } from "../_features/useShapeStudio";
import type { TrimsStudio } from "../_features/useTrimsStudio";

type StudioContextsProps = { settings: StudioSettings; trims: TrimsStudio; shape: ShapeStudio; children: ReactNode };

/** The studio's shared state handed to the windows below it: the settings, the topstitches (G3), the buttons (G1) and shaping by hand. */
export default function StudioContexts({ settings, trims, shape, children }: StudioContextsProps) {
  return (
    <StudioSettingsContext value={settings}>
      <TopstitchContext value={trims.topstitch}>
        <ButtonsContext value={trims.buttons}><ShapeContext value={shape}>{children}</ShapeContext></ButtonsContext>
      </TopstitchContext>
    </StudioSettingsContext>
  );
}
