import type { WebGLProgramParametersWithUniforms } from "three";
import { HEM_ROWS, HEM_TURN } from "@/lib/constants";

const glsl = (value: number) => value.toFixed(6);

/**
 * How a sewn cloth's surface rises and falls (m) near its seams and hems, from how far off and how far along they are: the groove where
 * two pieces meet, the rows a hem's thread pulls in, and the small puckers that sewing leaves. Allowances and hems are turned to the
 * inside: the edge of that second ply shows there only. Drawn on the face as well, a hem looked like a cuff turned up. `wide` is the size of a pixel, below which nothing can be shown.
 */
const RELIEF = /* glsl */ `
  varying vec4 vTrim;
  varying vec2 vLip;
  float dent(float away, float width, float wide) { float w = max(width, wide); return exp(-(away * away) / (w * w)); }
  float puckers(float along, float lean) { return sin(6.2832 * (along / 0.0125 + lean) + 2.0 * sin(along * 47.0)) * (0.6 + 0.4 * sin(along * 91.0 + 1.0)); }
  float relief(vec4 trim, float wide, vec2 steady, float inside) {
    float seam = -0.0007 * dent(trim.x, 0.0011, wide)
      + mix(0.00012 * (1.0 - smoothstep(0.003, 0.014, trim.x)), 0.00035 * (1.0 - smoothstep(0.007, 0.0085 + wide, trim.x)), inside)
      + 0.00022 * puckers(trim.y, 0.0) * exp(-trim.x / 0.007) * steady.x;
    float hem = inside * 0.0005 * (1.0 - smoothstep(${glsl(HEM_TURN - 0.001)}, ${glsl(HEM_TURN + 0.0005)} + wide, trim.z))
      - 0.00022 * (${HEM_ROWS.map((row) => `dent(trim.z - ${glsl(row)}, 0.0012, wide)`).join(" + ")})
      + 0.00012 * puckers(trim.w, trim.z / 0.03) * smoothstep(0.004, 0.012, trim.z) * (1.0 - smoothstep(0.018, 0.034, trim.z)) * steady.y;
    return seam + hem;
  }
`;

/** The slope of that surface turns it to or from the light; nothing is coloured in. The lip is a round fold, and what is seen of a round thing faces the viewer. */
const TURN = /* glsl */ `
  if (vLip.x > 0.5) normal = normalize(normalize(vViewPosition) + 0.6 * cos(3.1416 * vLip.y) * normalize(vNormal));
  else {
    vec4 acrossX = dFdx(vTrim), acrossY = dFdy(vTrim);
    // The size (m) on the cloth of a step to the next pixel.
    vec2 pixel = max(vec2(length(dFdx(vViewPosition)), length(dFdy(vViewPosition))), 1e-7);
    float wide = 0.5 * (pixel.x + pixel.y);
    // Where one line hands over to the next the length along them jumps: no puckers there.
    vec2 jump = vec2(length(vec2(acrossX.y, acrossY.y)), length(vec2(acrossX.w, acrossY.w))) / wide;
    vec2 steady = 1.0 - smoothstep(1.8, 2.6, jump);
    float inside = gl_FrontFacing ? 0.0 : 1.0;
    float here = relief(vTrim, wide, steady, inside);
    vec2 slope = vec2(relief(vTrim + acrossX, wide, steady, inside) - here, relief(vTrim + acrossY, wide, steady, inside) - here) / pixel;
    normal = perturbNormalArb(-vViewPosition, normal, slope, faceDirection);
  }
`;

/** How far (m) the lip of a free edge reaches: the thickness of turned and folded cloth. */
const THICKNESS = 0.0018;

/** Gives a material the details of sewn cloth: seams, hems and edges with a thickness. For meshes made by `clothGeometry`. */
export function drawClothDetail(shader: WebGLProgramParametersWithUniforms): void {
  shader.vertexShader = shader.vertexShader
    .replace("#include <common>", "#include <common>\n attribute vec4 trim;\n attribute vec2 lip;\n varying vec4 vTrim;\n varying vec2 vLip;")
    .replace("#include <morphtarget_vertex>", `#include <morphtarget_vertex>\n vTrim = trim;\n vLip = lip;\n transformed -= normalize(objectNormal) * lip.y * ${glsl(THICKNESS)};`);
  shader.fragmentShader = shader.fragmentShader
    .replace("#include <bumpmap_pars_fragment>", `#include <bumpmap_pars_fragment>\n${RELIEF}`)
    .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n${TURN}`);
}
