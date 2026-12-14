"use client";

import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { BackSide, Color, Mesh, PMREMGenerator, Scene, ShaderMaterial, SphereGeometry } from "three";
import type { Texture } from "three";

/** A bright studio: pale walls, a white ceiling light, tall soft boxes, and a darker band low down that gives polished metal its contrast. */
const ROOM = /* glsl */ `
  varying vec3 vWay;
  float box(float at, float from, float to, float soft) { return smoothstep(from - soft, from + soft, at) * (1.0 - smoothstep(to - soft, to + soft, at)); }
  void main() {
    vec3 way = normalize(vWay);
    float turn = atan(way.x, way.z);
    float light = mix(0.3, 0.6, smoothstep(-0.7, 0.3, way.y)) - 0.2 * box(way.y, -0.5, -0.1, 0.2);
    light += 1.6 * smoothstep(0.72, 0.9, way.y);
    light += (2.4 * box(turn, -1.15, -0.6, 0.06) + 1.1 * box(turn, 0.95, 1.25, 0.05) + 1.2 * box(abs(turn), 2.5, 2.8, 0.06)) * box(way.y, -0.2, 0.62, 0.06);
    gl_FragColor = vec4(vec3(light), 1.0);
  }
`;

/** What polished metal mirrors, or null for any other look. The lights that suit cloth leave most of the room black, and metal shows nothing but the room. */
export function useMetalReflection(isMetal: boolean): Texture | null {
  const gl = useThree((state) => state.gl);
  const target = useMemo(() => {
    if (!isMetal) return null;
    const scene = new Scene(), maker = new PMREMGenerator(gl);
    scene.background = new Color("#000000");
    const room = new Mesh(new SphereGeometry(5, 64, 32), new ShaderMaterial({ side: BackSide, vertexShader: "varying vec3 vWay; void main() { vWay = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: ROOM }));
    scene.add(room);
    const made = maker.fromScene(scene);
    maker.dispose();
    room.geometry.dispose();
    room.material.dispose();
    return made;
  }, [gl, isMetal]);
  useEffect(() => () => target?.dispose(), [target]);
  return target?.texture ?? null;
}
