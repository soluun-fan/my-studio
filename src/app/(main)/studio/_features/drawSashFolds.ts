import type { WebGLProgramParametersWithUniforms } from "three";
import type { SashFolds } from "@/types/sashFolds";

const glsl = (value: number) => value.toFixed(6);

/** How high (m) a wound ply stands over the crease between it and the next. */
const PLY_RISE = 0.0016;
/** How dark a crease's bottom is: light does not reach into it. */
const CREASE_SHADE = 0.22;

/**
 * A wound sash's look (render only): its long cloth is wrapped round a few times, so it shows soft plies along its length with a
 * crease between each, that wander a little up and down as they go round. `folds` gives where the sash lies in the texture layout.
 */
export function drawSashFolds(shader: WebGLProgramParametersWithUniforms, folds: SashFolds): void {
  const across = folds.isAcrossV ? "vSashUv.y" : "vSashUv.x", along = folds.isAcrossV ? "vSashUv.x" : "vSashUv.y";
  const plies = glsl(folds.plies), low = glsl(folds.from), span = glsl(Math.max(folds.to - folds.from, 1e-4));
  const SHAPE = /* glsl */ `
    varying vec2 vSashUv;
    float sashAt(float t, float s) { return t * ${plies} + 0.22 * sin(s * 6.1 + t * 2.0) + 0.12 * sin(s * 15.3 + 1.7); }
    float sashRise(vec2 uv) {
      float t = clamp((${across} - ${low}) / ${span}, 0.0, 1.0), s = ${along};
      float ply = pow(sin(3.14159 * fract(sashAt(t, s))), 0.55);
      return ${glsl(PLY_RISE)} * ply + 0.00025 * sin(s * 31.0 + t * 9.0);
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
    { float crease = 1.0 - clamp(sashRise(vSashUv) / ${glsl(PLY_RISE)}, 0.0, 1.0); diffuseColor.rgb *= 1.0 - ${glsl(CREASE_SHADE)} * crease * crease; }
  `;
  shader.vertexShader = shader.vertexShader
    .replace("#include <common>", "#include <common>\n varying vec2 vSashUv;")
    .replace("#include <uv_vertex>", "#include <uv_vertex>\n vSashUv = uv;");
  shader.fragmentShader = shader.fragmentShader
    .replace("#include <bumpmap_pars_fragment>", `#include <bumpmap_pars_fragment>\n${SHAPE}`)
    .replace("#include <color_fragment>", `#include <color_fragment>\n${SHADE}`)
    .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n${TURN}`);
}
