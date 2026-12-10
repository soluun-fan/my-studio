import { Color, DoubleSide, MeshPhysicalMaterial, Vector4 } from "three";
import type { Texture } from "three";
import type { ClothBase, DeelColourway } from "@/types/clothStory";

const STORY_COLOURS = { silk: "#7a2920", lining: "#1f4150" };

export type ClothUniforms = {
  uDyeReach: { value: number };
  uEdge: { value: number };
};

/**
 * Silk for the story cloth (MeshPhysical with sheen), extended in its shader: the mask keeps the deel (`offcut` false)
 * or the offcut, raw muslin turns to dyed silk brocade as the dye wave passes (mm from the neck), the inside shows the
 * lining, and `uEdge` lights the cut edge in gold while the shears go round. The uniforms ride on `userData.uniforms`.
 */
export function clothMaterial(
  mask: Texture,
  brocade: Texture,
  bounds: ClothBase["bounds"],
  offcut: boolean,
  colours: Pick<DeelColourway, "silk" | "lining"> = STORY_COLOURS,
) {
  const uniforms: ClothUniforms = { uDyeReach: { value: 0 }, uEdge: { value: 0 } };
  const material = new MeshPhysicalMaterial({
    side: DoubleSide,
    roughness: 0.62,
    sheen: 1,
    sheenRoughness: 0.42,
    sheenColor: new Color("#e8c79a"),
    transparent: offcut,
  });
  material.userData.uniforms = uniforms;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms, {
      uMask: { value: mask },
      uBrocade: { value: brocade },
      uBounds: { value: new Vector4(...bounds) },
      uMode: { value: offcut ? 1 : 0 },
      uMuslin: { value: new Color("#ece4d2") },
      uMuslinBack: { value: new Color("#d6cbb4") },
      uSilk: { value: new Color(colours.silk) },
      uLining: { value: new Color(colours.lining) },
      uGold: { value: new Color("#e0b765") },
    });
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec2 pat;\nvarying vec2 vPat;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvPat = pat;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform sampler2D uMask; uniform sampler2D uBrocade; uniform vec4 uBounds; uniform float uMode, uDyeReach, uEdge;
uniform vec3 uMuslin, uMuslinBack, uSilk, uLining, uGold; varying vec2 vPat; float clothEdge;
float clothHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float clothNoise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(clothHash(i), clothHash(i + vec2(1.0, 0.0)), f.x), mix(clothHash(i + vec2(0.0, 1.0)), clothHash(i + 1.0), f.x), f.y);
}`,
      )
      .replace(
        "#include <map_fragment>",
        `float inside = texture2D(uMask, (vPat - uBounds.xy) / uBounds.zw).r;
if (uMode < 0.5 ? inside < 0.5 : inside >= 0.5) discard;
clothEdge = 1.0 - clamp(abs(inside - 0.5) * 2.4, 0.0, 1.0);
float weave = texture2D(uBrocade, vPat / 150.0).r;
float grain = texture2D(uBrocade, vPat / 37.0 + 0.31).r;
// The dye front bleeds unevenly along the cloth, as dye wicks through silk.
float bleed = clothNoise(vPat / 160.0) * 0.65 + clothNoise(vPat / 55.0) * 0.35;
float wave = length(vPat * vec2(1.0, 0.75)) + (bleed - 0.5) * 260.0;
float dyed = 1.0 - smoothstep(uDyeReach - 220.0, uDyeReach, wave);
vec3 silk = uSilk * mix(0.7, 1.45, weave);
vec3 muslin = uMuslin * mix(0.84, 1.1, weave) * mix(0.96, 1.03, grain);
diffuseColor.rgb = gl_FrontFacing ? mix(muslin, silk, dyed) : mix(uMuslinBack, uLining * mix(0.85, 1.15, weave), dyed);`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        "#include <emissivemap_fragment>\ntotalEmissiveRadiance += uGold * clothEdge * uEdge * 2.2;",
      );
  };
  return { material, uniforms };
}
