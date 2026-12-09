import { AdditiveBlending, BufferGeometry, Float32BufferAttribute, Group, Points, ShaderMaterial, Vector3 } from "three";
import { hexToVec3 } from "./hexToVec3";
import { STAR_SHADERS } from "./starShaders";
import { STARFIELD } from "./starfieldConfig";

export function buildStarfield() {
  const { count, depth } = STARFIELD;
  const positions = new Float32Array(count * 3);
  const palette = new Float32Array(count);
  const bright = new Float32Array(count);
  const scales = new Float32Array(count);
  const phases = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    positions[i3] = (Math.random() - 0.5) * 24;
    positions[i3 + 1] = (Math.random() - 0.5) * 16;
    positions[i3 + 2] = (Math.random() - 0.5) * depth;
    palette[i] = Math.floor(Math.random() * 3);
    bright[i] = 0.7 + Math.random() * 0.6;
    scales[i] = 0.5 + Math.pow(Math.random(), 1.4) * 2.5;
    phases[i] = Math.random();
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("aScale", new Float32BufferAttribute(scales, 1));
  geometry.setAttribute("aPhase", new Float32BufferAttribute(phases, 1));
  geometry.setAttribute("aPalette", new Float32BufferAttribute(palette, 1));
  geometry.setAttribute("aBright", new Float32BufferAttribute(bright, 1));

  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    vertexShader: STAR_SHADERS.vertex,
    fragmentShader: STAR_SHADERS.fragment,
    uniforms: {
      uTime: { value: 0 },
      uSize: { value: STARFIELD.pointSize },
      uOpacity: { value: 0 },
      uDrift: { value: 0 },
      uDepth: { value: depth },
      uTwinkle: { value: STARFIELD.twinkle },
      uCursor: { value: new Vector3() },
      uRepelRadius: { value: STARFIELD.repelRadius },
      uRepelStrength: { value: STARFIELD.repelStrength },
      uActivity: { value: 0 },
      uColorA: { value: hexToVec3(STARFIELD.colorA) },
      uColorB: { value: hexToVec3(STARFIELD.colorB) },
      uColorC: { value: hexToVec3(STARFIELD.colorC) },
      uBrightness: { value: STARFIELD.brightness },
    },
  });

  const points = new Points(geometry, material);
  points.layers.enable(STARFIELD.layers.entire);
  const group = new Group();
  group.add(points);
  return { group, geometry, material };
}
