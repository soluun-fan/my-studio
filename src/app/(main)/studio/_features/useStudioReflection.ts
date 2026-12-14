"use client";

import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { BackSide, Color, Mesh, PMREMGenerator, Scene, ShaderMaterial, SphereGeometry } from "three";
import type { Texture } from "three";

/** What a mirror-like finish reflects: polished metal (all of the light) or gloss lacquer (a few percent of it, straight on). */
export type ReflectiveFinish = "metal" | "gloss";

/**
 * How bright the soft boxes are for each finish. Gloss black mirrors only about 4% of the light facing it, so its studio has a broad soft
 * box in front and much brighter boxes, as showroom photographs are lit; metal would be blown out by them.
 */
const LIGHTS: Record<ReflectiveFinish, { boxes: number; front: number }> = { metal: { boxes: 1, front: 0 }, gloss: { boxes: 5, front: 16 } };

/** A bright studio: pale walls, a white ceiling light, tall soft boxes, a darker band low down for contrast and (for gloss) a front box. */
const ROOM = /* glsl */ `
  uniform float boxes;
  uniform float front;
  varying vec3 vWay;
  float box(float at, float from, float to, float soft) { return smoothstep(from - soft, from + soft, at) * (1.0 - smoothstep(to - soft, to + soft, at)); }
  void main() {
    vec3 way = normalize(vWay);
    float turn = atan(way.x, way.z);
    float light = mix(0.3, 0.6, smoothstep(-0.7, 0.3, way.y)) - 0.2 * box(way.y, -0.5, -0.1, 0.2);
    light += boxes * 1.6 * smoothstep(0.72, 0.9, way.y);
    light += boxes * (2.4 * box(turn, -1.15, -0.6, 0.06) + 1.1 * box(turn, 0.95, 1.25, 0.05) + 1.2 * box(abs(turn), 2.5, 2.8, 0.06)) * box(way.y, -0.2, 0.62, 0.06);
    light += front * box(turn, -0.55, 0.35, 0.18) * box(way.y, -0.05, 0.65, 0.15);
    gl_FragColor = vec4(vec3(light), 1.0);
  }
`;

/** What a mirror-like finish reflects, or null for any other look. The lights that suit cloth leave most of the room black, and such a finish shows nothing but the room. */
export function useStudioReflection(finish: ReflectiveFinish | null): Texture | null {
  const gl = useThree((state) => state.gl);
  const target = useMemo(() => {
    if (!finish) return null;
    const scene = new Scene(), maker = new PMREMGenerator(gl);
    scene.background = new Color("#000000");
    const uniforms = { boxes: { value: LIGHTS[finish].boxes }, front: { value: LIGHTS[finish].front } };
    const vertexShader = "varying vec3 vWay; void main() { vWay = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";
    const room = new Mesh(new SphereGeometry(5, 64, 32), new ShaderMaterial({ side: BackSide, uniforms, vertexShader, fragmentShader: ROOM }));
    scene.add(room);
    const made = maker.fromScene(scene);
    maker.dispose();
    room.geometry.dispose();
    room.material.dispose();
    return made;
  }, [gl, finish]);
  useEffect(() => () => target?.dispose(), [target]);
  return target?.texture ?? null;
}
