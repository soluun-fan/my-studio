import { DirectionalLight, HemisphereLight } from "three";
import type { Scene } from "three";
import type { StillLight } from "@/types/renderStill";
import { STILL } from "./stillSettings";

/**
 * Sets the scene's lights to a still's preset and gives back the way to undo it: the main light is the one that casts shadows,
 * the other directional lights fill, the hemisphere is the sky, and the environment is what shiny cloth mirrors.
 */
export function withStillLights(scene: Scene, light: StillLight): () => void {
  const scale = STILL.lights[light], undo: (() => void)[] = [];
  const set = (target: { intensity: number }, factor: number) => {
    const was = target.intensity;
    target.intensity = was * factor;
    undo.push(() => { target.intensity = was; });
  };
  scene.traverse((object) => {
    if (object instanceof HemisphereLight) set(object, scale.sky);
    else if (object instanceof DirectionalLight) set(object, object.castShadow ? scale.key : scale.fill);
  });
  const mirrored = scene.environmentIntensity;
  scene.environmentIntensity = mirrored * scale.mirrored;
  undo.push(() => { scene.environmentIntensity = mirrored; });
  return () => undo.forEach((step) => step());
}
