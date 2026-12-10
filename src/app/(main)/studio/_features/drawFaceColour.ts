import type { WebGLProgramParametersWithUniforms } from "three";
import type { MannequinGender } from "@/types/garment3d";
import type { MannequinHeads } from "@/types/mannequin";

/**
 * A face's colours, from where a point lies (m) beside, above and in front of the middle of the eyes: brows along the ridge above them,
 * lips, the dark line of the lashes, and a little more blood in cheeks, nose and ears.
 */
const FACE = /* glsl */ `
  varying vec3 vOnFace;
  uniform vec3 eyeAt;
  uniform float eyeRadius;
  uniform float makeUp;
  uniform float mouthY;
  vec3 faceColour(vec3 skin) {
    vec3 p = vec3(abs(vOnFace.x), vOnFace.y - eyeAt.y, vOnFace.z - eyeAt.z);
    float isFront = smoothstep(-0.012, -0.002, p.z);
    float alongBrow = clamp((p.x - 0.013) / 0.04, 0.0, 1.0);
    float browY = 0.0148 + 0.0065 * sin(alongBrow * 2.3) - 0.003 * alongBrow;
    float browWide = mix(0.0036, 0.0011, alongBrow * alongBrow) * mix(1.25, 1.0, makeUp);
    float hairs = 0.8 + 0.2 * sin((p.x * 0.8 + p.y) * 5200.0);
    float brow = (1.0 - smoothstep(0.3, 1.25, abs(p.y - browY) / browWide)) * smoothstep(0.0115, 0.016, p.x) * (1.0 - smoothstep(0.05, 0.054, p.x)) * isFront * hairs;
    float cheek = exp(-dot(p.xy - vec2(0.045, -0.04), p.xy - vec2(0.045, -0.04)) / 0.0005) * isFront;
    float across = clamp(p.x / 0.0245, 0.0, 1.0), open = sqrt(max(0.0, 1.0 - across * across));
    float lipY = p.y - mouthY;
    float upper = 0.0092 * open - 0.0016 * exp(-p.x * p.x / 0.000012), lower = 0.0125 * open;
    float lip = (1.0 - smoothstep(-0.0012, 0.0008, lipY - upper)) * (1.0 - smoothstep(-0.0012, 0.0008, -lipY - lower)) * (1.0 - smoothstep(0.0225, 0.0245, p.x)) * isFront;
    vec3 fromEye = vec3(p.x - abs(eyeAt.x), p.y, p.z);
    float lash = (1.0 - smoothstep(0.0006, 0.0018, length(fromEye) - eyeRadius)) * smoothstep(-0.002, 0.002, p.y) * step(0.0, p.z);
    vec3 colour = mix(skin, skin * vec3(1.05, 0.83, 0.78), 0.45 * cheek);
    colour = mix(colour, skin * mix(vec3(0.92, 0.66, 0.62), vec3(0.85, 0.48, 0.45), makeUp), 0.75 * lip);
    return mix(mix(colour, vec3(0.018, 0.011, 0.008), 0.82 * brow), vec3(0.02, 0.012, 0.01), mix(0.45, 0.85, makeUp) * lash);
  }
`;

/** How far (m) above the eyes the line between the lips lies. A head keeps its size whatever the body's girths. */
const MOUTH = { female: -0.0649, male: -0.0705 };

/** Gives a skin material a face: for the mesh of a body's own face. */
export function drawFaceColour(shader: WebGLProgramParametersWithUniforms, { centres, radius }: MannequinHeads["eyes"], gender: MannequinGender): void {
  Object.assign(shader.uniforms, { eyeAt: { value: centres[0] }, eyeRadius: { value: radius }, makeUp: { value: gender === "female" ? 1 : 0 }, mouthY: { value: MOUTH[gender] } });
  shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\n varying vec3 vOnFace;").replace("#include <begin_vertex>", "#include <begin_vertex>\n vOnFace = position;");
  shader.fragmentShader = shader.fragmentShader.replace("#include <common>", `#include <common>\n${FACE}`).replace("#include <color_fragment>", "#include <color_fragment>\n diffuseColor.rgb = faceColour(diffuseColor.rgb);");
}
