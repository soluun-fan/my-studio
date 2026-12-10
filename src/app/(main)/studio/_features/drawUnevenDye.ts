import type { WebGLProgramParametersWithUniforms } from "three";
import { FABRIC_TILE_MM } from "@/lib/constants";
import { UNEVEN_DYE } from "@/lib/cloth/unevenDye";
import type { FabricWeave } from "@/types/fabric";

/** Smooth noise about 0 (−0.5 … 0.5) that does not repeat within a garment. It fades out before it gets finer than the picture can show. */
const NOISE = /* glsl */ `
  uniform vec3 unevenDye;
  float yarnHash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float yarnNoise(vec2 p) {
    vec2 cell = floor(p), t = p - cell, size = fwidth(p); t = t * t * (3.0 - 2.0 * t); cell += 400.0;
    float low = mix(yarnHash(cell), yarnHash(cell + vec2(1.0, 0.0)), t.x), high = mix(yarnHash(cell + vec2(0.0, 1.0)), yarnHash(cell + 1.0), t.x);
    return (mix(low, high, t.y) - 0.5) * (1.0 - smoothstep(0.4, 1.0, max(size.x, size.y)));
  }
  float streaks(float across, float along) {
    return 0.45 * yarnNoise(vec2(across / 1.3, along / 70.0)) + 0.35 * yarnNoise(vec2(across / 3.1 + 17.0, along / 130.0)) + 0.2 * yarnNoise(vec2(across / 11.0 + 31.0, along / 210.0));
  }
`;

const DYE = /* glsl */ `
  #ifdef USE_MAP
    vec2 onCloth = vMapUv * ${FABRIC_TILE_MM.toFixed(1)};
    diffuseColor.rgb *= 1.0 + unevenDye.x * streaks(onCloth.x, onCloth.y) + unevenDye.y * streaks(onCloth.y + 5000.0, onCloth.x)
      + unevenDye.z * (0.6 * yarnNoise(onCloth / 7.0) + 0.4 * yarnNoise(onCloth / 23.0 + 9.0));
  #endif
`;

/** Lets a material's dye vary the way its yarns do (`UNEVEN_DYE`), over the whole garment instead of in a tile that repeats. */
export function drawUnevenDye(shader: WebGLProgramParametersWithUniforms, weave: FabricWeave): void {
  shader.uniforms.unevenDye = { value: UNEVEN_DYE[weave] };
  shader.fragmentShader = shader.fragmentShader
    .replace("#include <map_pars_fragment>", `#include <map_pars_fragment>\n${NOISE}`)
    .replace("#include <map_fragment>", `#include <map_fragment>\n${DYE}`);
}
