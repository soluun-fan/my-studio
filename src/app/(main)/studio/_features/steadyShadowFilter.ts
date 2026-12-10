import { ShaderChunk } from "three";

/** three.js' soft shadow from a directional or spot light: five samples turned by a per-pixel noise, meant to be blended over frames that this viewer never blends. */
const NOISY = /float phi = interleavedGradientNoise\( gl_FragCoord\.xy \) \* PI2;\s*shadow = \([\s\S]*?\) \* 0\.2;/;
/** Sixteen samples on one fixed disk; each is itself a 2×2 hardware comparison, so the edge of a shadow is smooth. */
const STEADY = /* glsl */ `float shadowSum = 0.0;
				for ( int i = 0; i < 16; i ++ ) shadowSum += texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( i, 16, 0.0 ) * radius, shadowCoord.z ) );
				shadow = shadowSum / 16.0;`;

/**
 * Makes the soft shadow the same at every pixel. Where cloth half shades itself (a fold's side, under the bust), the noise showed
 * as a grid of dots over the whole garment. Must run before the first material is compiled; says whether the filter is now steady.
 */
export function steadyShadowFilter(): boolean {
  ShaderChunk.shadowmap_pars_fragment = ShaderChunk.shadowmap_pars_fragment.replace(NOISY, STEADY);
  return !NOISY.test(ShaderChunk.shadowmap_pars_fragment) && ShaderChunk.shadowmap_pars_fragment.includes("vogelDiskSample( i, 16, 0.0 )");
}
