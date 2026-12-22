import type { WebGLProgramParametersWithUniforms } from "three";
import type { SashFolds } from "@/types/sashFolds";

const glsl = (value: number) => value.toFixed(6);

/** How high (m) a wound ply's edge stands over the ply it laps (2026-12-23: raised from 2.2 mm so the winding reads from the viewer). */
const PLY_RISE = 0.0045;
/** How dark the shadow under a ply's edge is: light does not reach under it. */
const CREASE_SHADE = 0.5;
/** How high (m) the small creases pulled into the cloth where it is wound tight stand. */
const GATHER_RISE = 0.0004;

/**
 * A wound sash's look (render only, D-77, D-91): its long cloth is wrapped round several times, so it shows plies lapped one over the
 * next: each rises at its edge, falls away under the ply above and lies in that ply's shadow; the plies wander a little up and down
 * as they go round, and the cloth is pulled into short creases where it is wound tight. `folds` gives where the sash lies in the
 * texture layout.
 */
export function drawSashFolds(shader: WebGLProgramParametersWithUniforms, folds: SashFolds): void {
  const across = folds.isAcrossV ? "vSashUv.y" : "vSashUv.x", along = folds.isAcrossV ? "vSashUv.x" : "vSashUv.y";
  const plies = glsl(folds.plies), low = glsl(folds.from), span = glsl(Math.max(folds.to - folds.from, 1e-4));
  const SHAPE = /* glsl */ `
    varying vec2 vSashUv;
    float sashAt(float t, float s) { return t * ${plies} + 0.2 * sin(s * 5.3 + t * 2.0) + 0.1 * sin(s * 13.7 + 1.7) + 0.25 * sin(s * 2.1); }
    float sashLap(vec2 uv) {
      float t = clamp((${across} - ${low}) / ${span}, 0.0, 1.0);
      return fract(sashAt(t, ${along}));
    }
    float sashRise(vec2 uv) {
      float t = clamp((${across} - ${low}) / ${span}, 0.0, 1.0), s = ${along}, at = sashAt(t, s), lap = fract(at);
      float ply = smoothstep(0.0, 0.14, lap) * (1.0 - 0.55 * lap);
      float gather = sin(s * 74.0 + 9.0 * floor(at) + 2.5 * sin(s * 11.0)) * smoothstep(0.12, 0.45, lap) * (1.0 - lap);
      return ${glsl(PLY_RISE)} * ply + ${glsl(GATHER_RISE)} * gather;
    }
  `;
  const TURN = /* glsl */ `
    {
      vec2 pixel = max(vec2(length(dFdx(vViewPosition)), length(dFdy(vViewPosition))), 1e-7);
      float rise = sashRise(vSashUv);
      vec2 slope = vec2(dFdx(rise), dFdy(rise)) / pixel;
      normal = perturbNormalArb(-vViewPosition, normal, slope, faceDirection);
    }
  `;
  const SHADE = /* glsl */ `
    { float lap = sashLap(vSashUv), under = smoothstep(0.7, 1.0, lap), lip = 1.0 - smoothstep(0.0, 0.06, lap);
      diffuseColor.rgb *= (1.0 - ${glsl(CREASE_SHADE)} * under * under) * (1.0 + 0.08 * lip); }
  `;
  shader.vertexShader = shader.vertexShader
    .replace("#include <common>", "#include <common>\n varying vec2 vSashUv;")
    .replace("#include <uv_vertex>", "#include <uv_vertex>\n vSashUv = uv;");
  shader.fragmentShader = shader.fragmentShader
    .replace("#include <bumpmap_pars_fragment>", `#include <bumpmap_pars_fragment>\n${SHAPE}`)
    .replace("#include <color_fragment>", `#include <color_fragment>\n${SHADE}`)
    .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n${TURN}`);
}
