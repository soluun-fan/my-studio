import type { WebGLProgramParametersWithUniforms } from "three";

/**
 * Draws lines on the cloth as if `metres` nearer the camera, so they lie on its surface instead of flickering half inside it
 * (polygon offset does not move lines). Morphing (the pieces laid flat) still applies: only the projection is changed.
 */
export function liftTowardCamera(shader: WebGLProgramParametersWithUniforms, metres: number) {
  shader.vertexShader = shader.vertexShader.replace(
    "#include <project_vertex>",
    `#include <project_vertex>
    mvPosition.xyz *= max(0.0, 1.0 - ${metres.toFixed(5)} / max(length(mvPosition.xyz), 1e-4));
    gl_Position = projectionMatrix * mvPosition;`,
  );
}
